## Summary
<!-- Briefly describe what this PR changes and why. -->

## Type of Change
- [ ] `feat:` New feature
- [ ] `fix:` Bug fix
- [ ] `refactor:` Internal refactoring
- [ ] `test:` Tests
- [ ] `docs:` Documentation
- [ ] `ci:` / `build:` CI/CD or build configuration

## Quality Gates Verified
- [ ] `pnpm run typecheck` passed
- [ ] `pnpm run lint` passed (0 errors)
- [ ] `pnpm run test:i18n` passed
- [ ] `node --test tests/api-services.test.mjs` passed
- [ ] `node scripts/test-demo-e2e.mjs` passed
- [ ] `pnpm run build` passed

## Security & Scope Checklist
- [ ] No `.env*`, secrets, JWTs, or personal/patient data committed
- [ ] Demo Mode and Live API Mode remain strictly isolated
- [ ] Bilingual EN (LTR) and AR (RTL) verified for UI changes
