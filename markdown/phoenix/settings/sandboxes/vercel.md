<!-- 원문: https://arize.com/docs/phoenix/settings/sandboxes/vercel | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# Vercel Sandbox

Vercel 인프라의 임시 컴퓨팅에서 코드 평가자를 실행합니다.

![Vercel Sandbox](../../../../phoenix/img/assets_svgs_vercel.svg)

[**Vercel Sandbox**](https://vercel.com/docs/vercel-sandbox)는 특정 Vercel 팀과 프로젝트로 범위가 한정된 Vercel 인프라의 임시 컴퓨팅에서 각 평가를 실행합니다. Python 평가자와 TypeScript 평가자를 모두 지원합니다.

## 설정

Vercel Sandbox에는 세 가지 값이 필요합니다.

| 값 | 설명 | 찾을 수 있는 곳 |
| :-- | :-- | :-- |
| `VERCEL_TOKEN` | 개인 액세스 토큰 | [Account Settings → Tokens](https://vercel.com/account/tokens) |
| `VERCEL_PROJECT_ID` | 프로젝트의 리소스 ID | Project Settings → General |
| `VERCEL_TEAM_ID` | 팀의 리소스 ID | `https://vercel.com/teams/<your-team>/settings#team-id` |

그런 다음 다음과 같이 합니다.

1. **자격 증명을 Phoenix에 추가합니다.** [Settings → Sandboxes](../sandboxes.md)를 열고, **Vercel Sandbox** 행을 찾아 톱니바퀴 아이콘을 클릭한 다음, 각 값을 해당 필드에 붙여 넣습니다. Phoenix 서버의 환경 변수로 설정할 수도 있습니다.
2. **설정을 만듭니다.** **Sandbox Configurations**에서 **New Sandbox**를 클릭하고, **Vercel Sandbox**를 선택하고, 언어(Python 또는 TypeScript)를 고르고, 타임아웃과 환경 변수나 의존성을 설정한 다음 저장합니다.

Vercel의 전체 인증 안내는 [Vercel Sandbox 인증](https://vercel.com/docs/vercel-sandbox/concepts/authentication)을 참고하세요.

## 다음 단계

- [코드 평가자](../../evaluation/server-evals/code-evaluators.md): 이 샌드박스에서 실행되는 코드 평가자를 만듭니다.
- [샌드박스](../sandboxes.md): 샌드박스 제공자와 코드 평가자가 사용하는 설정입니다.
