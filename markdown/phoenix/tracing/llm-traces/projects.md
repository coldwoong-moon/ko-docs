<!-- 원문: https://arize.com/docs/phoenix/tracing/llm-traces/projects | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 프로젝트

프로젝트는 `support-agent-dev`와 `support-agent-prod`처럼 하나의 애플리케이션이나 환경의 트레이스를 담습니다. 추적 설정이 각 트레이스의 프로젝트를 지정합니다. [프로젝트로 트레이스 보내기](../how-to-tracing/setup-tracing/setup-using-phoenix-otel.md#send-traces-to-a-project)를 참고하세요.

[동영상: 프로젝트 목록에서 support-agent 프로젝트를 열고, 트레이스로 전환한 다음, 트레이스와 그 LLM 스팬 하나를 여는 모습](https://storage.googleapis.com/arize-phoenix-assets/assets/videos/docs/tracing/llm-traces/projects.mp4)

!!! info

    부서나 사업부별로 프로젝트를 격리하려면 워크스페이스가 있는 [Arize AX](https://arize.com/docs/ax/security-and-settings/sso-and-rbac?utm_source=phoenix-docs&utm_medium=web&utm_campaign=px-to-ax&utm_content=projects#spaces)를 사용하세요.

## 탭

| 탭 | 내용 |
| --- | --- |
| **Spans**, **Traces**, **Sessions** | 프로젝트의 스팬, 트레이스, [세션](sessions.md). 테이블을 좁히려면 [필터 표현식](../how-to-tracing/filter-expressions.md)을 입력하세요. |
| **Metrics** | 시간에 따른 트레이스, 스팬, 오류, 지연 시간, 토큰, 비용, 주석 점수의 차트. |
| **Evaluators** | 프로젝트의 프로젝트 평가자. [평가자](#evaluators)를 참고하세요. |
| **Config** | 프로젝트 설정, [보존 정책](../../settings/data-retention.md), 주석 설정, 이름별 주석 수. |

## 평가자

**Evaluators** 탭은 프로젝트의 [프로젝트 평가자](../../evaluation/project-evaluators/overview.md)를 나열합니다. 프로젝트 평가자는 새 스팬, 트레이스, 세션을 평가하고 각 결과를 주석으로 저장합니다. 이 탭은 평가 대기열, 각 평가자의 상태, 결과도 보여 줍니다.

- [프로젝트 평가자 추가하기](../../evaluation/project-evaluators/add-a-project-evaluator.md)
- [프로젝트 평가자 모니터링하기](../../evaluation/project-evaluators/monitor.md)

## 프로젝트 설정

**Config** 탭의 **Project Settings**에서 프로젝트의 설명과 색상을 설정합니다. **Default Project Tab**은 처음 열리는 탭을 설정합니다.

## 이름으로 주석 삭제하기

**Config** 탭의 **Annotations** 카드는 프로젝트의 주석 이름을 **Span Annotations**, **Trace Annotations**, **Session Annotations** 아래에 나열합니다. 이름을 삭제하면 그 이름의 모든 주석이 삭제됩니다. 특정 시간 범위의 주석만 삭제하려면 **Only delete within a time range**를 켜고 **Start**와 **End**를 설정하세요.

!!! warning

    삭제는 실행 취소할 수 없습니다.

관리자는 이름으로 주석을 삭제할 수 있습니다. 인증이 꺼져 있으면 모든 사용자가 삭제할 수 있습니다. 스팬의 주석 하나를 삭제하려면 스팬의 **Annotations** 테이블을 사용하세요.

## 명령 팔레트

**⌘K**(macOS) 또는 **Ctrl+K**(Windows와 Linux)를 눌러 페이지, 프로젝트, 데이터셋, 실험, 프롬프트를 검색하세요.

## 다음 단계

- [프로젝트 평가자](../../evaluation/project-evaluators/overview.md): 프로젝트에 도착하는 새 스팬, 트레이스, 세션을 평가합니다.
- [트레이스](../concepts-tracing/what-are-traces.md): 스팬, 트레이스, 그리고 이들이 담는 어트리뷰트입니다.
