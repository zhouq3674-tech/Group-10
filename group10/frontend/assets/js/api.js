const CART_KEY = "lululemon-clone-cart";
const AUTH_KEY = "lululemon-clone-auth";

export function getCartId() {
    let value = localStorage.getItem(CART_KEY);
    if (!value) {
        value = crypto.randomUUID();
        localStorage.setItem(CART_KEY, value);
    }
    return value;
}

export function getAuthSession() {
    try {
        const value = JSON.parse(localStorage.getItem(AUTH_KEY) || "null");
        return value?.accessToken ? value : null;
    } catch {
        return null;
    }
}

export function setAuthSession(session) {
    localStorage.setItem(AUTH_KEY, JSON.stringify(session));
    return session;
}

export function clearAuthSession() {
    localStorage.removeItem(AUTH_KEY);
}

async function request(path, options = {}) {
    const auth = getAuthSession();
    const headers = {
        Accept: "application/json",
        ...(options.body ? {"Content-Type": "application/json"} : {}),
        ...(auth?.accessToken ? {Authorization: `Bearer ${auth.accessToken}`} : {}),
        ...(options.headers || {})
    };
    const response = await fetch(path, {...options, headers});
    if (!response.ok) {
        let message = `Request failed (${response.status})`;
        try {
            const body = await response.json();
            message = body.detail || body.message || message;
        } catch {
            // Keep the status-based message for non-JSON errors.
        }
        if (response.status === 401 && path.startsWith("/api/account")) {
            clearAuthSession();
        }
        const error = new Error(message);
        error.status = response.status;
        throw error;
    }
    if (response.status === 204) {
        return null;
    }
    return response.json();
}

function toQuery(params = {}) {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
        if (Array.isArray(value)) {
            value.filter(item => item !== undefined && item !== null && item !== "")
                .forEach(item => query.append(key, item));
        } else if (value !== undefined && value !== null && value !== "") {
            query.set(key, value);
        }
    });
    return query.toString();
}

export const api = {
    register(payload) {
        return request("/api/auth/register", {
            method: "POST",
            body: JSON.stringify(payload)
        }).then(setAuthSession);
    },
    login(payload) {
        return request("/api/auth/login", {
            method: "POST",
            body: JSON.stringify(payload)
        }).then(setAuthSession);
    },
    requestEmailCode(email) {
        return request("/api/auth/email-code/request", {
            method: "POST",
            body: JSON.stringify({email})
        });
    },
    verifyEmailCode(email, code) {
        return request("/api/auth/email-code/verify", {
            method: "POST",
            body: JSON.stringify({email, code})
        });
    },
    me() {
        return request("/api/account/me");
    },
    wishlist() {
        return request("/api/account/wishlist");
    },
    addWishlist(productId) {
        return request("/api/account/wishlist", {
            method: "POST",
            body: JSON.stringify({productId})
        });
    },
    removeWishlist(productId) {
        return request(`/api/account/wishlist/${encodeURIComponent(productId)}`, {
            method: "DELETE"
        });
    },
    addresses() {
        return request("/api/account/addresses");
    },
    createAddress(payload) {
        return request("/api/account/addresses", {
            method: "POST",
            body: JSON.stringify(payload)
        });
    },
    updateAddress(id, payload) {
        return request(`/api/account/addresses/${id}`, {
            method: "PUT",
            body: JSON.stringify(payload)
        });
    },
    deleteAddress(id) {
        return request(`/api/account/addresses/${id}`, {
            method: "DELETE"
        });
    },
    accountOrders() {
        return request("/api/account/orders");
    },
    products(params = {}) {
        return request(`/api/products?${toQuery(params)}`);
    },
    product(id) {
        return request(`/api/products/${encodeURIComponent(id)}`);
    },
    reviews(productId) {
        return request(`/api/products/${encodeURIComponent(productId)}/reviews`);
    },
    createReview(productId, payload) {
        return request(`/api/account/products/${encodeURIComponent(productId)}/reviews`, {
            method: "POST",
            body: JSON.stringify(payload)
        });
    },
    filters(params = {}) {
        return request(`/api/filters?${toQuery(params)}`);
    },
    promotion() {
        return request("/api/promotion");
    },
    runtime() {
        return request("/api/runtime");
    },
    search(q, limit = 6) {
        return request(`/api/search?${toQuery({q, limit})}`);
    },
    cart(cartId = getCartId()) {
        return request(`/api/cart/${cartId}`);
    },
    addToCart({productId, variantId, quantity = 1}) {
        return request(`/api/cart/${getCartId()}/items`, {
            method: "POST",
            body: JSON.stringify({productId, variantId, quantity})
        });
    },
    updateCartItem(itemId, quantity) {
        return request(`/api/cart/${getCartId()}/items/${itemId}`, {
            method: "PATCH",
            body: JSON.stringify({quantity})
        });
    },
    removeCartItem(itemId) {
        return request(`/api/cart/${getCartId()}/items/${itemId}`, {
            method: "DELETE"
        });
    },
    checkout(payload) {
        return request(`/api/cart/${getCartId()}/checkout`, {
            method: "POST",
            body: JSON.stringify(payload)
        });
    },
    order(orderNumber, email) {
        const query = email ? `?${new URLSearchParams({email})}` : "";
        return request(`/api/orders/${encodeURIComponent(orderNumber)}${query}`);
    }
};
