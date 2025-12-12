import { routes } from './app.routes';
import { authGuard } from './core/guards/auth.guard';

describe('app routes', () => {
  it('protects the cards routes with AuthGuard', () => {
    const myCardsRoute = routes.find((route) => route.path === 'my-cards');
    const newCardRoute = routes.find((route) => route.path === 'my-cards/new');
    const editCardRoute = routes.find((route) => route.path === 'my-cards/:id/edit');

    expect(myCardsRoute?.canActivate).toContain(authGuard);
    expect(newCardRoute?.canActivate).toContain(authGuard);
    expect(editCardRoute?.canActivate).toContain(authGuard);
  });
});
