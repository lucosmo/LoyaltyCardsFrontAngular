import { routes } from './app.routes';
import { adminGuard } from './core/guards/admin.guard';
import { authGuard } from './core/guards/auth.guard';

describe('app routes', () => {
  it('protects the cards routes with AuthGuard', () => {
    const myCardsRoute = routes.find((route) => route.path === 'my-cards');
    const newCardRoute = routes.find((route) => route.path === 'my-cards/new');
    const editCardRoute = routes.find((route) => route.path === 'my-cards/:id/edit');
    const editAccountRoute = routes.find((route) => route.path === 'my-account/edit');

    expect(myCardsRoute?.canActivate).toContain(authGuard);
    expect(newCardRoute?.canActivate).toContain(authGuard);
    expect(editCardRoute?.canActivate).toContain(authGuard);
    expect(editAccountRoute?.canActivate).toContain(authGuard);
  });

  it('protects the admin users routes with AuthGuard and AdminGuard', () => {
    const adminUsersRoute = routes.find((route) => route.path === 'admin/users');
    const adminCreateUserRoute = routes.find((route) => route.path === 'admin/users/new');

    expect(adminUsersRoute?.canActivate).toContain(authGuard);
    expect(adminUsersRoute?.canActivate).toContain(adminGuard);
    expect(adminCreateUserRoute?.canActivate).toContain(authGuard);
    expect(adminCreateUserRoute?.canActivate).toContain(adminGuard);
  });
});
