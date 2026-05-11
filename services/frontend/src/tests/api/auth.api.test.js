// Tests for the authentication API functions (login, register, getMe).
import { loginUser, registerUser, getMe } from '../../api/auth.api';
import api from '../../api/axios';

// Mock the shared axios instance so no real HTTP requests are made.
vi.mock('../../api/axios', () => ({
  default: {
    post: vi.fn(),
    get: vi.fn(),
  },
}));

describe('auth.api - authentication API wrapper functions', () => {
  afterEach(() => {
    vi.clearAllMocks();
  });

  // Verify loginUser sends the correct POST payload and unwraps the response.
  it('loginUser calls POST /auth/login with email and password', async () => {
    const mockResponse = {
      data: { data: { token: 'abc123', user: { id: '1', email: 'test@test.com' } } },
    };
    api.post.mockResolvedValueOnce(mockResponse);

    const result = await loginUser('test@test.com', 'password123');

    expect(api.post).toHaveBeenCalledWith('/auth/login', {
      email: 'test@test.com',
      password: 'password123',
    });
    expect(result).toEqual({ token: 'abc123', user: { id: '1', email: 'test@test.com' } });
  });

  // Verify registerUser sends name, email, password and unwraps the response.
  it('registerUser calls POST /auth/register with name, email, and password', async () => {
    const mockResponse = {
      data: { data: { token: 'xyz789', user: { id: '2', name: 'Jane', email: 'jane@test.com' } } },
    };
    api.post.mockResolvedValueOnce(mockResponse);

    const result = await registerUser('Jane', 'jane@test.com', 'securePass');

    expect(api.post).toHaveBeenCalledWith('/auth/register', {
      name: 'Jane',
      email: 'jane@test.com',
      password: 'securePass',
    });
    expect(result).toEqual({
      token: 'xyz789',
      user: { id: '2', name: 'Jane', email: 'jane@test.com' },
    });
  });

  // Verify getMe hits the correct endpoint and unwraps the response.
  it('getMe calls GET /auth/me and returns the user data', async () => {
    const mockResponse = {
      data: { data: { user: { id: '1', name: 'John', email: 'john@test.com' } } },
    };
    api.get.mockResolvedValueOnce(mockResponse);

    const result = await getMe();

    expect(api.get).toHaveBeenCalledWith('/auth/me');
    expect(result).toEqual({ user: { id: '1', name: 'John', email: 'john@test.com' } });
  });
});
