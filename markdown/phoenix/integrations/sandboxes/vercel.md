<!-- 원문: https://arize.com/docs/phoenix/integrations/sandboxes/vercel | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# Vercel Sandbox

Vercel 인프라의 임시 컴퓨팅에서 Phoenix 코드 평가자를 실행합니다.

![Vercel Sandbox](../../../../phoenix/img/assets_svgs_vercel.svg)

[**Vercel Sandbox**](https://vercel.com/docs/vercel-sandbox)는 Vercel 인프라의 임시 컴퓨팅에서 Vercel 팀과 프로젝트 범위로 코드를 실행합니다. Phoenix는 이를 Python 및 TypeScript [코드 평가자](../../evaluation/server-evals/code-evaluators.md)의 호스팅 백엔드로 사용합니다. 팀이 이미 Vercel을 사용하고 있고 샌드박스 사용량을 같은 결제 및 접근 제어 아래로 모으고 싶을 때 적합합니다.

## 설정

1. [Vercel 대시보드](https://vercel.com/account/tokens)에서 토큰을 만들고 팀 ID와 프로젝트 ID를 확인해 두세요.
2. **Settings → Sandboxes**에서 `VERCEL_TOKEN`, `VERCEL_PROJECT_ID`, `VERCEL_TEAM_ID`를 추가하세요.

전체 구성 세부 정보는 [Settings → Sandboxes → Vercel Sandbox](../../settings/sandboxes/vercel.md)를, 셀프 호스팅 설정은 [샌드박스 백엔드](../../self-hosting/features/sandbox-runtimes.md)를 참고하세요.
