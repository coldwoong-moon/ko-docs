<!-- 원문: https://arize.com/docs/phoenix/integrations/sandboxes/modal | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# Modal

Modal의 서버리스 컨테이너 플랫폼에서 Phoenix 코드 평가자를 실행합니다.

![Modal](../../../../phoenix/img/assets_svgs_modal.svg)

[**Modal**](https://modal.com/)은 1초 미만의 콜드 스타트와 Python 우선의 사용성을 갖춘 서버리스 컨테이너 플랫폼입니다. Phoenix는 Modal의 빠른 컨테이너 스케줄링, 넉넉한 타임아웃, 실행당 과금의 이점을 얻는 Python [코드 평가자](../../evaluation/server-evals/code-evaluators.md)의 호스팅 백엔드로 Modal을 사용합니다.

## 설정

1. [modal.com](https://modal.com/)에서 가입하고 토큰 쌍을 만드세요.
2. **Settings → Sandboxes**에서 `MODAL_TOKEN_ID`와 `MODAL_TOKEN_SECRET`을 추가하세요.

전체 구성 세부 정보는 [Settings → Sandboxes → Modal](../../settings/sandboxes/modal.md)을, 셀프 호스팅 설정은 [샌드박스 백엔드](../../self-hosting/features/sandbox-runtimes.md)를 참고하세요.
