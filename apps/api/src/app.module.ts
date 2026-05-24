import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ThrottlerModule } from '@nestjs/throttler';
import { ScheduleModule } from '@nestjs/schedule';
import { PrismaModule } from './database/prisma.module';
import { AuthModule } from './modules/auth/auth.module';
import { UsersModule } from './modules/users/users.module';
import { StockMasterModule } from './modules/stock-master/stock-master.module';
import { MarketDataModule } from './modules/market-data/market-data.module';
import { ChartsModule } from './modules/charts/charts.module';
import { ScreenerModule } from './modules/screener/screener.module';
import { WatchlistModule } from './modules/watchlists/watchlist.module';
import { RecommendationsModule } from './modules/recommendations/recommendations.module';
import { EventsModule } from './modules/events/events.module';
import { AlertsModule } from './modules/alerts/alerts.module';
import { PortfolioModule } from './modules/portfolio/portfolio.module';
import { OrdersModule } from './modules/orders/orders.module';
import { HealthModule } from './modules/health/health.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    ThrottlerModule.forRoot([{
      ttl: parseInt(process.env.RATE_LIMIT_TTL || '60') * 1000,
      limit: parseInt(process.env.RATE_LIMIT_MAX || '100'),
    }]),
    ScheduleModule.forRoot(),
    PrismaModule,
    AuthModule,
    UsersModule,
    StockMasterModule,
    MarketDataModule,
    ChartsModule,
    ScreenerModule,
    WatchlistModule,
    RecommendationsModule,
    EventsModule,
    AlertsModule,
    PortfolioModule,
    OrdersModule,
    HealthModule,
  ],
})
export class AppModule {}
