'use client';

import 'client-only';

import type { AxiosInstance } from 'axios';
import { guardRouteDataSourceCall } from '@/core/client/errors/route-data-source-exceptions/route-data-source-exceptions-mapper';
import type { ProfileDto } from '@/features/profile/neutral/dto/profile-dto';
import { apiRoutes } from '@/shell/neutral/routes-contracts/api-routes';

/**
 * Browser data source that talks to the Next.js profile route handlers.
 */
export class ProfileRouteDataSource {
  constructor(private readonly axiosInstance: AxiosInstance) {}

  /**
   * Creates the current authenticated user's first profile name.
   */
  createProfileName(name: string): Promise<ProfileDto> {
    return guardRouteDataSourceCall(async () => {
      const response = await this.axiosInstance.post<ProfileDto>(
        apiRoutes.profile.name,
        { name },
      );

      return response.data;
    });
  }
}
