// backend/src/core/core.service.ts
import { Injectable } from '@nestjs/common';
import { CoreGateway } from './core.gateway';

@Injectable()
export class CoreService {
    constructor(private readonly coreGateway: CoreGateway) { }

    setStable() {
        this.coreGateway.emitCoreUpdate({ status: 'stable' });
    }

    setAttention() {
        this.coreGateway.emitCoreUpdate({ status: 'attention' });
    }

    setIntervention(meta?: any) {
        this.coreGateway.emitCoreUpdate({ status: 'intervention', meta });
    }
}
