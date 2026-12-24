<!-- 원문: https://arize.com/docs/phoenix/tracing/llm-traces/metrics | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 지표 대시보드

각 Phoenix 프로젝트에는 미리 정의된 지표 대시보드가 제공됩니다

프로젝트마다 대시보드가 있습니다. **Dashboards**를 열고 프로젝트를 선택하세요.

![지난 7일 동안의 support-agent 프로젝트를 선택한 Dashboards 페이지. 오류를 빨간색으로 표시한 시간에 따른 트레이스, 트레이스 지연 시간 백분위수, 프롬프트와 완성별 비용, 비용 기준 상위 모델 차트가 있습니다.](../../../../phoenix/img/assets_images_phoenix-docs-images_tracing_llm-traces_dashboard-2026-12.webp)

*Phoenix 프로젝트의 미리 정의된 지표 대시보드*

Phoenix는 지표를 위해 프로젝트의 트레이스를 색인합니다. 기본 대시보드에는 다음이 포함됩니다.

- 시간에 따른 **트레이스**
- **트레이스 지연 시간** 백분위수
- USD로 추정한 **비용**
- **비용 기준 상위 모델**
- **토큰 기준 상위 모델**
- 프롬프트와 완성별 **토큰 사용량**
- 입력, 캐시, 오디오 부분별 **프롬프트 토큰 세부 정보**
- 출력, 추론, 오디오 부분을 포함한 **완성 토큰 세부 정보**
- 시간에 따른 **LLM 스팬 수**
- 시간에 따른 **오류가 있는 LLM 스팬**
- 시간에 따른 **도구 스팬 수**
- 시간에 따른 **오류가 있는 도구 스팬**
- **평균 스팬 주석 점수**
- **평균 트레이스 주석 점수**
- **평균 세션 주석 점수**

!!! info

    개발자가 아닌 이해관계자에게 맞춘 지표를 포함해 트레이스 데이터에 대한 사용자 지정 알림과 대시보드가 필요하다면 [Arize AX의 Dashboards가 이러한 추가 기능을 지원합니다](https://arize.com/docs/ax/observe/dashboards?utm_source=phoenix-docs&utm_medium=web&utm_campaign=px-to-ax&utm_content=metrics).

## 다음 단계

- [프로젝트 평가자](../../evaluation/project-evaluators/overview.md): 프로젝트에 도착하는 새 스팬, 트레이스, 세션을 평가합니다.
- [비용 추적](../how-to-tracing/cost-tracking.md): 토큰 사용량과 LLM 비용을 다룹니다.
