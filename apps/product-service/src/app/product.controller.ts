import { Controller, Get, Post, Put, Delete, Body, Param, Headers, Query, UnauthorizedException, Inject, UseInterceptors, UploadedFile, BadRequestException, ForbiddenException } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ProductService } from './product.service';

@Controller('products')
export class ProductController {
  constructor(@Inject(ProductService) private readonly productService: ProductService) {}

  // Seller context is derived from the authenticated user id in product-service.
  private getProviderUserId(headers: any): number {
    const userId = headers['x-user-id'];
    if (!userId) throw new UnauthorizedException('Missing x-user-id header for Seller context');
    return parseInt(userId, 10);
  }

  private requireInternalAccess(headers: Record<string, string | string[] | undefined>) {
    const expectedToken = process.env.INTERNAL_SERVICE_TOKEN ?? 'internal-dev-token';
    const actualToken = headers['x-internal-token'];
    const normalizedToken = Array.isArray(actualToken) ? actualToken[0] : actualToken;
    if (normalizedToken !== expectedToken) {
      throw new ForbiddenException('Invalid internal service token');
    }
  }

  // --- FILE UPLOAD ---

  @Post('upload')
  @UseInterceptors(FileInterceptor('file'))
  uploadImage(@UploadedFile() file: Express.Multer.File) {
    if (!file) {
      throw new BadRequestException('No file uploaded');
    }
    const publicBaseUrl = (process.env.PUBLIC_BASE_URL ?? '').replace(/\/+$/, '');
    const uploadPath = `/uploads/products/${file.filename}`;
    const url = publicBaseUrl ? `${publicBaseUrl}${uploadPath}` : uploadPath;
    return { url };
  }

  // --- SELLER ROUTES ---

  @Get('seller/metrics')
  getSellerMetrics(@Headers() headers: any) {
    const userId = this.getProviderUserId(headers);
    return this.productService.getSellerMetrics(userId);
  }

  @Post('seller')
  createProduct(@Headers() headers: any, @Body() data: any) {
    const userId = this.getProviderUserId(headers);
    return this.productService.createProduct(userId, data);
  }

  @Get('seller')
  getMyShopProducts(@Headers() headers: any) {
    const userId = this.getProviderUserId(headers);
    return this.productService.getShopProducts(userId);
  }

  @Put('seller/:id')
  updateProduct(@Headers() headers: any, @Param('id') id: string, @Body() data: any) {
    const userId = this.getProviderUserId(headers);
    return this.productService.updateProduct(userId, +id, data);
  }

  @Delete('seller/:id')
  deleteProduct(@Headers() headers: any, @Param('id') id: string) {
    const userId = this.getProviderUserId(headers);
    return this.productService.deleteProduct(userId, +id);
  }

  @Get('seller/context')
  getSellerContext(@Headers() headers: any) {
    const userId = this.getProviderUserId(headers);
    return this.productService.getSellerContext(userId);
  }

  @Post('seller/shop-application')
  applyForShop(@Headers() headers: any, @Body() body: { name?: string; description?: string }) {
    const userId = this.getProviderUserId(headers);
    return this.productService.applyForShop(userId, {
      name: body?.name ?? '',
      description: body?.description,
    });
  }

  @Get('seller/:id')
  getSellerProductDetail(@Headers() headers: any, @Param('id') id: string) {
    const userId = this.getProviderUserId(headers);
    return this.productService.getSellerProductById(userId, +id);
  }

  // --- INTERNAL ADMIN ROUTES ---

  @Get('internal/admin/stats')
  getAdminStats(@Headers() headers: Record<string, string | string[] | undefined>) {
    this.requireInternalAccess(headers);
    return this.productService.getAdminStats();
  }

  @Get('internal/admin/pending-shops')
  getPendingShops(@Headers() headers: Record<string, string | string[] | undefined>) {
    this.requireInternalAccess(headers);
    return this.productService.getPendingShops();
  }

  @Put('internal/admin/shops/:id/approve')
  approveShop(
    @Headers() headers: Record<string, string | string[] | undefined>,
    @Param('id') id: string,
  ) {
    this.requireInternalAccess(headers);
    return this.productService.approveShop(+id);
  }

  @Get('internal/admin/shops')
  getAllShopsInternal(
    @Headers() headers: Record<string, string | string[] | undefined>,
    @Query('status') status?: string,
  ) {
    this.requireInternalAccess(headers);
    return this.productService.getAllShopsForAdmin(status);
  }

  @Put('internal/admin/shops/:id/status')
  updateShopStatusInternal(
    @Headers() headers: Record<string, string | string[] | undefined>,
    @Param('id') id: string,
    @Body() body: { status?: string },
  ) {
    this.requireInternalAccess(headers);
    return this.productService.updateShopStatus(+id, body.status ?? 'active');
  }

  @Delete('internal/admin/shops/:id')
  deletePendingShopInternal(
    @Headers() headers: Record<string, string | string[] | undefined>,
    @Param('id') id: string,
  ) {
    this.requireInternalAccess(headers);
    return this.productService.removePendingShop(+id);
  }

  @Get('internal/admin/products')
  getAllProductsInternal(@Headers() headers: Record<string, string | string[] | undefined>) {
    this.requireInternalAccess(headers);
    return this.productService.getAllProductsForAdmin();
  }

  @Put('internal/admin/products/:id/status')
  updateProductStatusInternal(
    @Headers() headers: Record<string, string | string[] | undefined>,
    @Param('id') id: string,
    @Body() body: { status?: string },
  ) {
    this.requireInternalAccess(headers);
    return this.productService.updateProductAdminStatus(+id, body.status ?? 'active');
  }

  @Get('internal/admin/reviews')
  getAllReviewsInternal(@Headers() headers: Record<string, string | string[] | undefined>) {
    this.requireInternalAccess(headers);
    return this.productService.getAllReviewsForAdmin();
  }

  // --- PUBLIC ROUTES (TAXONOMY MUST BE BEFORE :id) ---

  @Get('categories/all')
  getCategories() {
    return this.productService.getCategories();
  }

  @Get('categories/:id/attributes')
  getCategoryAttributes(@Param('id') id: string) {
    return this.productService.getCategoryAttributes(+id);
  }

  @Get()
  getAllActiveProducts() {
    return this.productService.getActiveProducts();
  }

  @Get(':id')
  getProductDetail(@Param('id') id: string) {
    return this.productService.getProductById(+id);
  }
}
