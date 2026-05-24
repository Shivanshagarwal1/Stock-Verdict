import { Module } from '@nestjs/common';
import { StockMasterController } from './stock-master.controller';
import { StockMasterService } from './stock-master.service';

@Module({
  controllers: [StockMasterController],
  providers: [StockMasterService],
  exports: [StockMasterService],
})
export class StockMasterModule {}
