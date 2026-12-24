<!-- 원문: https://arize.com/docs/phoenix/integrations/sandboxes/e2b | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# E2B

E2B의 호스팅 마이크로 VM 샌드박스에서 Phoenix 코드 평가자를 실행합니다.

![E2B](../../../../phoenix/img/assets_svgs_e2b.svg)

[**E2B**](https://e2b.dev/)는 AI가 생성한 코드를 실행하기 위해 만들어진 호스팅 마이크로 VM 샌드박스를 제공합니다. Phoenix는 E2B를 Python [코드 평가자](../../evaluation/server-evals/code-evaluators.md)의 호스팅 백엔드로 사용합니다. 각 호출에 커널 수준 격리, 런타임 의존성 설치, 명시적으로 허용하는 나가는 네트워크 접근을 갖춘 새 VM을 제공하면서도 배포의 나머지 부분을 노출하지 않습니다.

## 설정

1. [e2b.dev](https://e2b.dev/)에서 가입하고 API 키를 만드세요.
2. **Settings → Sandboxes**에서 `E2B_API_KEY`로 추가하세요.

전체 구성 세부 정보는 [Settings → Sandboxes → E2B](../../settings/sandboxes/e2b.md)를, 셀프 호스팅 설정은 [샌드박스 백엔드](../../self-hosting/features/sandbox-runtimes.md)를 참고하세요.
