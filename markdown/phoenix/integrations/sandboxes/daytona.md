<!-- 원문: https://arize.com/docs/phoenix/integrations/sandboxes/daytona | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# Daytona

Daytona의 관리형 개발 샌드박스에서 Phoenix 코드 평가자를 실행합니다.

![Daytona](../../../../phoenix/img/assets_svgs_daytona.svg)

[**Daytona**](https://www.daytona.io/)는 빠른 스냅샷 기반 시작을 갖춘 관리형 개발 샌드박스를 제공합니다. Phoenix는 로컬 샌드박스보다 강력한 격리, 더 긴 최대 타임아웃, 런타임 의존성 설치가 필요한 Python 및 TypeScript [코드 평가자](../../evaluation/server-evals/code-evaluators.md)의 호스팅 백엔드로 Daytona를 사용합니다.

## 설정

1. [daytona.io](https://www.daytona.io/)에서 가입하고 API 키를 생성하세요.
2. **Settings → Sandboxes**에서 `DAYTONA_API_KEY`로 추가하세요.

전체 구성 세부 정보는 [Settings → Sandboxes → Daytona](../../settings/sandboxes/daytona.md)를, 셀프 호스팅 설정은 [샌드박스 백엔드](../../self-hosting/features/sandbox-runtimes.md)를 참고하세요.
