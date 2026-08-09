import { HttpInterceptorFn } from '@angular/common/http';

export const authInterceptor: HttpInterceptorFn = (req, next) => {

  // Skip adding token for requests that don't require authentication
  if (req.headers.get('No-Auth') === 'True') {
    return next(req);
  }

  if (typeof window !== 'undefined') {

    // Read the correct token from localStorage
    const authToken = localStorage.getItem('token');

    // If there is no token, send the request without Authorization header
    if (!authToken) {
      return next(req);
    }

    // Add the Authorization header
    const authReq = req.clone({
      setHeaders: {
        Authorization: `Bearer ${authToken}`
      }
    });

    return next(authReq);
  }

  return next(req);
};
