<!-- 원문: https://arize.com/docs/phoenix/settings/sandboxes/daytona | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# Daytona

Daytona의 관리형 개발 샌드박스에서 코드 평가자를 실행합니다.

![Daytona](../../../../phoenix/img/assets_svgs_daytona.svg)

[**Daytona**](https://www.daytona.io/)는 자체 클라우드의 관리형 개발 샌드박스에서 각 평가를 실행합니다. 샌드박스는 스냅샷에서 시작하므로 시작이 빠르며, Daytona는 Python 평가자와 TypeScript 평가자를 모두 지원합니다.

## 설정

1. Daytona 계정이 아직 없다면 [daytona.io](https://www.daytona.io/)에서 **계정을 만듭니다**.
2. Daytona 대시보드에서 **API 키를 생성합니다**.
3. **키를 Phoenix에 추가합니다.** [Settings → Sandboxes](../sandboxes.md)를 열고, **Daytona** 행을 찾아 톱니바퀴 아이콘을 클릭한 다음, 키를 `DAYTONA_API_KEY`로 붙여 넣습니다. 대신 Phoenix 서버의 환경 변수로 설정할 수도 있습니다.
4. **설정을 만듭니다.** **Sandbox Configurations**에서 **New Sandbox**를 클릭하고, **Daytona**를 선택하고, 언어(Python 또는 TypeScript)를 고르고, 타임아웃과 환경 변수나 의존성을 설정한 다음 저장합니다.

## 다음 단계

- [코드 평가자](../../evaluation/server-evals/code-evaluators.md): 이 샌드박스에서 실행되는 코드 평가자를 만듭니다.
- [샌드박스](../sandboxes.md): 샌드박스 제공자와 코드 평가자가 사용하는 설정입니다.
