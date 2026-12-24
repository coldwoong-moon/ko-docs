<!-- 원문: https://redis.io/docs/latest/develop/ai/context-engine/lens/inspect-sessions/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# 세션 검사하기

Lens UI에서 세션을 찾고 각 턴의 단계, 타이밍, 캡처된 콘텐츠를 읽습니다.

Lens 사용자 인터페이스(UI)를 사용하여 세션을 찾고, 턴을 열고, 각 단계에서 일어난 일을 확인합니다.

## Lens에 연결하기

Lens를 엽니다. Redis Cloud에서는 콘솔 메뉴의 **Iris** 아래에서 **Lens**를 선택합니다. Lens는 콘솔 로그인을 사용합니다. 자체 관리형에서는 Lens가 자격 증명을 요청합니다. 읽기 키를 붙여 넣고 **Connect**를 선택하세요. 관리자가 [Lens를 콘솔에 연결합니다](https://redis.io/docs/latest/operate/iris/lens/self-managed/operations/#connect-the-console).

## 세션 찾기

1. 에이전트를 선택합니다. Lens는 해당 에이전트의 세션을 최근 활동 순으로 나열합니다.
1. 시간 범위를 선택합니다. Lens는 인스턴스가 보존하는 범위를 제공합니다.
1. 로드된 세션을 좁히려면 세션 ID 또는 사용자 ID의 일부로 검색합니다.

각 세션에는 턴 수, 사용자 ID, 턴의 결과가 표시됩니다. 세션 ID 접두사, 사용자 ID 또는 결과로 전체 시간 범위를 검색하려면 [읽기 애플리케이션 프로그래밍 인터페이스(API)](read-api.md#list-sessions)를 사용하세요.

## 턴의 단계 읽기

세션을 선택하여 턴을 확인한 다음 턴을 펼칩니다. Lens는 턴의 단계를 실행된 순서대로 타임라인으로 보여 줍니다.

- 각 단계에는 이름과 걸린 시간이 표시됩니다. 동시에 실행된 단계는 함께 나타납니다.
- 회상 단계는 각 결과를 (소스가 제공하는 경우) 점수와 함께 나열하고, **Entered prompt** 또는 **Not used**로 표시합니다.
- Iris 서비스 단계는 Agent Playbooks 발견이나 Context Gateway 도구 호출과 같은 서비스와 작업을 표시합니다.

회상, 도구 또는 Iris 서비스 단계를 선택하면 Lens가 캡처한 요청과 결과를 포함한 세부 정보가 열립니다.

## 캡처된 콘텐츠 보기

단계 세부 정보에는 회상 쿼리, 각 결과, 도구 입력과 출력 등 Lens가 캡처한 텍스트가 표시됩니다. 텍스트를 사용할 수 없으면 단계에 그 이유가 표시됩니다.

| 레이블 | 의미 |
| ----- | ------- |
| Content expired | 텍스트가 콘텐츠 보존 기간보다 오래되었습니다. |
| Content not captured | 턴이 실행될 때 콘텐츠 캡처가 꺼져 있었습니다. |
| Content could not be fetched | Lens가 텍스트를 로드하지 못했습니다. 나중에 다시 시도하세요. |

[콘텐츠 캡처](concepts.md#content-capture)와 [보존](concepts.md#retention)을 참고하세요.
