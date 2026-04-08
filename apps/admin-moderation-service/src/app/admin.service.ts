import { BadGatewayException, Injectable } from '@nestjs/common';
import { PrismaService } from './prisma.service';

@Injectable()
export class AdminService {
  constructor(private prisma: PrismaService) {}

  private readonly authBaseUrl =
    process.env.AUTH_SERVICE_BASE_URL ?? 'http://localhost:3002/api/auth';

  private readonly productBaseUrl =
    process.env.PRODUCT_SERVICE_BASE_URL ?? 'http://localhost:3001/api/products';

  private readonly internalServiceToken =
    process.env.INTERNAL_SERVICE_TOKEN ?? 'internal-dev-token';

  private getInternalHeaders() {
    return {
      'x-internal-token': this.internalServiceToken,
    };
  }

  private async requestJson<T>(url: string, init?: RequestInit): Promise<T> {
    let response: Response;

    try {
      response = await fetch(url, {
        ...init,
        headers: {
          ...this.getInternalHeaders(),
          ...(init?.headers ?? {}),
        },
      });
    } catch (error: any) {
      throw new BadGatewayException(`Upstream request failed: ${url} (${error.message || error})`);
    }

    if (!response.ok) {
      throw new BadGatewayException(`Upstream request failed: ${url} (${response.status})`);
    }

    return response.json() as Promise<T>;
  }

  private async enrichShopsWithOwners<T extends { owner_id: number | null }>(
    shops: T[],
  ): Promise<Array<T & { owner_name: string }>> {
    const ids = [...new Set(shops.map((s) => s.owner_id).filter((x): x is number => x != null))];
    if (ids.length === 0) {
      return shops.map((s) => ({ ...s, owner_name: '—' }));
    }
    const users = await this.requestJson<Array<{ id: number; email: string; full_name: string | null }>>(
      `${this.authBaseUrl}/internal/admin/users-by-ids?ids=${ids.join(',')}`,
    );
    const map = new Map(users.map((u) => [u.id, u.full_name || u.email]));
    return shops.map((s) => ({
      ...s,
      owner_name: s.owner_id != null ? map.get(s.owner_id) ?? `#${s.owner_id}` : '—',
    }));
  }

  async getStats() {
    const [authStats, productStats] = await Promise.all([
      this.requestJson<{ activeUsers: number }>(`${this.authBaseUrl}/internal/admin/stats`),
      this.requestJson<{ activeShops: number; pendingApplications: number }>(
        `${this.productBaseUrl}/internal/admin/stats`,
      ),
    ]);

    return {
      activeUsers: authStats.activeUsers,
      activeShops: productStats.activeShops,
      pendingApplications: productStats.pendingApplications,
    };
  }

  async getPendingShops() {
    const shops = await this.requestJson<Array<{
      id: number;
      name: string | null;
      slug: string | null;
      owner_id: number | null;
      status: string | null;
      created_at: string | null;
    }>>(`${this.productBaseUrl}/internal/admin/pending-shops`);
    return this.enrichShopsWithOwners(shops);
  }

  async getShopsForAdminUi(status?: string) {
    const qs = status && status !== 'all' ? `?status=${encodeURIComponent(status)}` : '';
    const shops = await this.requestJson<Array<{
      id: number;
      owner_id: number | null;
      name: string | null;
      slug: string | null;
      description: string | null;
      rating: number;
      status: string | null;
      created_at: string | null;
    }>>(`${this.productBaseUrl}/internal/admin/shops${qs}`);
    return this.enrichShopsWithOwners(shops);
  }

  async approveShop(id: number) {
    return this.requestJson<{ id: number; status: string | null }>(
      `${this.productBaseUrl}/internal/admin/shops/${id}/approve`,
      {
        method: 'PUT',
      },
    );
  }

  async rejectShop(id: number) {
    return this.requestJson<{ ok: boolean; id: number }>(
      `${this.productBaseUrl}/internal/admin/shops/${id}`,
      {
        method: 'DELETE',
      },
    );
  }

  async updateShopStatus(id: number, status: string) {
    return this.requestJson(`${this.productBaseUrl}/internal/admin/shops/${id}/status`, {
      method: 'PUT',
      body: JSON.stringify({ status }),
      headers: { 'Content-Type': 'application/json' },
    });
  }

  async getUsersForAdmin() {
    return this.requestJson(`${this.authBaseUrl}/internal/admin/users`);
  }

  async updateUserStatus(id: number, status: string) {
    return this.requestJson(`${this.authBaseUrl}/internal/admin/users/${id}/status`, {
      method: 'PUT',
      body: JSON.stringify({ status }),
      headers: { 'Content-Type': 'application/json' },
    });
  }

  async getProductsForAdmin() {
    return this.requestJson(`${this.productBaseUrl}/internal/admin/products`);
  }

  async updateProductStatus(id: number, status: string) {
    return this.requestJson(`${this.productBaseUrl}/internal/admin/products/${id}/status`, {
      method: 'PUT',
      body: JSON.stringify({ status }),
      headers: { 'Content-Type': 'application/json' },
    });
  }

  async getReviewsForAdmin() {
    const reviews = await this.requestJson<
      Array<{
        id: number;
        user_id: number;
        product_id: number;
        rating: number;
        comment: string | null;
        created_at: string | null;
        product_name: string;
      }>
    >(`${this.productBaseUrl}/internal/admin/reviews`);
    const ids = [...new Set(reviews.map((r) => r.user_id))];
    if (ids.length === 0) {
      return reviews.map((r) => ({ ...r, reviewer_name: `User #${r.user_id}` }));
    }
    const users = await this.requestJson<Array<{ id: number; email: string; full_name: string | null }>>(
      `${this.authBaseUrl}/internal/admin/users-by-ids?ids=${ids.join(',')}`,
    );
    const map = new Map(users.map((u) => [u.id, u.full_name || u.email]));
    return reviews.map((r) => ({
      ...r,
      reviewer_name: map.get(r.user_id) ?? `User #${r.user_id}`,
    }));
  }

  async submitReport(data: any) {
    const report = await this.prisma.report.create({
      data: {
        reporter_id: data.reporter_id,
        target_type: data.target_type,
        product_id: data.product_id,
        shop_id: data.shop_id,
        report_reason_id: data.report_reason_id || 1,
        custom_reason: data.custom_reason,
        title: data.title,
        description: data.description,
        severity: data.severity || 'medium',
        status: 'pending',
        evidence_urls: data.evidence_urls || null,
      },
    });
    return report;
  }

  async getAllReports() {
    return this.prisma.report.findMany({
      include: {
        report_reason: true,
      },
      orderBy: {
        created_at: 'desc',
      },
    });
  }

  async updateReportStatus(id: number, data: any) {
    return this.prisma.report.update({
      where: { id },
      data: {
        status: data.status,
        admin_id: data.admin_id,
        admin_note: data.admin_note,
        resolution: data.resolution,
        resolved_at: data.status === 'resolved' || data.status === 'closed' ? new Date() : null,
      },
    });
  }
}
