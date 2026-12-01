import { Controller, Get, Param } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { PricesService } from './prices.service';

@ApiTags('prices')
@Controller('prices')
export class PricesController {
    constructor(private readonly pricesService: PricesService) { }

    @Get()
    @ApiOperation({ summary: 'Get all cryptocurrency prices' })
    @ApiResponse({ status: 200, description: 'Returns all crypto prices' })
    getAllPrices() {
        return this.pricesService.getAllPrices();
    }

    @Get(':symbol')
    @ApiOperation({ summary: 'Get price for specific cryptocurrency' })
    @ApiResponse({ status: 200, description: 'Returns price for the specified symbol' })
    getPrice(@Param('symbol') symbol: string) {
        return this.pricesService.getPrice(symbol);
    }
}
