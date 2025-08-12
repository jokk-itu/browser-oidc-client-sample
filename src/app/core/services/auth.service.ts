import { Injectable } from '@angular/core';
import { IndexedDbDPoPStore, User, UserManager, WebStorageStateStore } from 'oidc-client-ts';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  userManager: UserManager;

  constructor() {
    const settings = {
      authority: environment.stsAuthority,
      client_id: environment.clientId,
      redirect_uri: `${environment.clientRoot}signin-callback`,
      silent_redirect_uri: `${environment.clientRoot}silent-callback.html`,
      post_logout_redirect_uri: `${environment.clientRoot}`,
      response_type: 'code',
      scope: environment.clientScope,
      userStore: new WebStorageStateStore({ store: window.localStorage }),
      dpop: {
        bind_authorization_code: true,
        store: new IndexedDbDPoPStore()
      }
    };
    this.userManager = new UserManager(settings);
  }

  getUser(): Promise<User | null> {
    return this.userManager.getUser();
  }

  login(): Promise<void> {
    return this.userManager.signinRedirect();
  }

  renewToken(): Promise<User | null> {
    return this.userManager.signinSilent();
  }

  logout(): Promise<void> {
    return this.userManager.signoutRedirect();
  }

  async dpopProof(resource: string): Promise<string | undefined> {
    let user = await this.userManager.getUser();
    if (!user){
      return undefined;
    }
    
    return this.userManager.dpopProof(resource, user);
  }
}
