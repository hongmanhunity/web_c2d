import { Controller, Get, Put, Delete, Param, Post, Body, Headers, Query, UnauthorizedException } from '@nestjs/common';
import { AdminService } from './admin.service';

@Controller('admin')
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Get('dashboard')
  getAdminStats() {
    return this.adminService.getStats();
  }

  @Get('applications')
  getPendingShops() {
    return this.adminService.getPendingShops();
  }

  @Put('applications/:id/approve')
  approveShop(@Param('id') id: string) {
    return this.adminService.approveShop(+id);
  }

  @Delete('applications/:id')
  rejectApplication(@Param('id') id: string) {
    return this.adminService.rejectShop(+id);
  }

  @Get('shops')
  getShops(@Query('status') status?: string) {
    return this.adminService.getShopsForAdminUi(status);
  }

  @Put('shops/:id/status')
  updateShopStatus(@Param('id') id: string, @Body() body: { status?: string }) {
    return this.adminService.updateShopStatus(+id, body.status ?? 'active');
  }

  @Get('users')
  getUsersForAdmin() {
    return this.adminService.getUsersForAdmin();
  }

  @Put('users/:id/status')
  updateUserStatus(@Param('id') id: string, @Body() body: { status?: string }) {
    return this.adminService.updateUserStatus(+id, body.status ?? 'active');
  }

  @Get('products')
  getProductsForAdmin() {
    return this.adminService.getProductsForAdmin();
  }

  @Put('products/:id/status')
  updateProductStatus(@Param('id') id: string, @Body() body: { status?: string }) {
    return this.adminService.updateProductStatus(+id, body.status ?? 'active');
  }

  @Get('reviews')
  getReviewsForAdmin() {
    return this.adminService.getReviewsForAdmin();
  }

  // User Report endpoint
  @Post('report')
  submitReport(@Headers() headers: any, @Body() data: any) {
    const token = headers['authorization']?.replace('Bearer ', '');
    if (!token) {
      throw new UnauthorizedException('Missing authorization token');
    }
    return this.adminService.submitReport(data);
  }

  @Get('reports')
  getAllReports() {
    return this.adminService.getAllReports();
  }

  @Put('reports/:id/status')
  updateReportStatus(@Param('id') id: string, @Body() data: any) {
    return this.adminService.updateReportStatus(+id, data);
  }
}
