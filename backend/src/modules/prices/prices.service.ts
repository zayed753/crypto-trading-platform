import { Injectable, OnModuleInit, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

export interface CryptoPrice {
    symbol: string;
    name: string;
    price: number;
    change_24h: number;
    change_24h_percent: number;
    volume_24h: number;
    market_cap: number;
    image: string;
    last_updated: Date;
}

@Injectable()
export class PricesService implements OnModuleInit {
    private readonly logger = new Logger(PricesService.name);
    private prices: Map<string, CryptoPrice> = new Map();
    private readonly supportedCoins = [
        'bitcoin', 'ethereum', 'binancecoin', 'ripple',
        'cardano', 'solana', 'dogecoin', 'tron'
    ];

    constructor(private configService: ConfigService) { }

    async onModuleInit() {
        await this.fetchPrices();
        // Update prices every 120 seconds (2 minutes) to avoid rate limits on free tier
        setInterval(() => this.fetchPrices(), 120000);
    }

    async fetchPrices(): Promise<void> {
        try {
            const apiUrl =
                this.configService.get<string>('COINGECKO_API_URL') ||
                'https://api.coingecko.com/api/v3';
            const ids = this.supportedCoins.join(',');

            const response = await fetch(
                `${apiUrl}/coins/markets?vs_currency=usd&ids=${ids}&order=market_cap_desc&sparkline=false&price_change_percentage=24h`
            );

            if (!response.ok) {
                throw new Error(`API responded with status: ${response.status}`);
            }

            const data = await response.json();

            for (const coin of data) {
                const price: CryptoPrice = {
                    symbol: coin.symbol.toUpperCase(),
                    name: coin.name,
                    price: coin.current_price,
                    change_24h: coin.price_change_24h || 0,
                    change_24h_percent: coin.price_change_percentage_24h || 0,
                    volume_24h: coin.total_volume,
                    market_cap: coin.market_cap,
                    image: coin.image,
                    last_updated: new Date(coin.last_updated),
                };
                this.prices.set(coin.symbol.toUpperCase(), price);
            }

            this.logger.log(`Updated prices for ${this.prices.size} coins`);
        } catch (error) {
            this.logger.error('Failed to fetch prices:', error);
            this.seedFallbackPrices();
        }
    }

    private seedFallbackPrices(): void {
        if (this.prices.size > 0) {
            return;
        }
        const fallback: Array<[string, string, number]> = [
            ['BTC', 'Bitcoin', 95000],
            ['ETH', 'Ethereum', 3300],
            ['BNB', 'BNB', 600],
            ['XRP', 'XRP', 0.55],
            ['SOL', 'Solana', 180],
            ['DOGE', 'Dogecoin', 0.12],
        ];
        for (const [symbol, name, price] of fallback) {
            this.prices.set(symbol, {
                symbol,
                name,
                price,
                change_24h: 0,
                change_24h_percent: 0,
                volume_24h: 0,
                market_cap: 0,
                image: `https://assets.coingecko.com/coins/images/1/small/bitcoin.png`,
                last_updated: new Date(),
            });
        }
        this.logger.warn('Using fallback price data (CoinGecko unavailable)');
    }

    getAllPrices(): CryptoPrice[] {
        return Array.from(this.prices.values());
    }

    getPrice(symbol: string): CryptoPrice | undefined {
        return this.prices.get(symbol.toUpperCase());
    }

    getPricesMap(): Map<string, CryptoPrice> {
        return this.prices;
    }
}
