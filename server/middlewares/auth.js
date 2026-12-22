import { getAuth } from '@clerk/express';

export const protect = (req, res, next) => {
    try {
        const auth = getAuth(req);
        if (!auth.userId || !auth.sessionId) {
            return res.status(401).json({
                success: false,
                message: 'Not authenticated'
            });
        }

        req.messageAuth = {
            userId: auth.userId,
            expiresAt: Number(auth.sessionClaims?.exp || 0) * 1000
        };
        next();
    } catch {
        return res.status(401).json({
            success: false,
            message: 'Not authenticated'
        });
    }
};
