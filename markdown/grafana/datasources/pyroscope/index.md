<!-- 원문: https://grafana.com/docs/grafana/latest/datasources/pyroscope/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Pyroscope 데이터 소스

Grafana Pyroscope는 수평으로 확장할 수 있고 가용성이 높은 멀티 테넌트 OSS 연속 프로파일링 집계 시스템입니다.
Pyroscope 데이터 소스를 추가하여 [Explore](../../visualizations/explore/index.md)에서 프로파일을 쿼리하세요.

Grafana는 Pyroscope를 기본적으로 지원하므로 플러그인을 설치할 필요가 없습니다. Pyroscope 데이터 소스에는 Grafana v12.3 이상이 필요합니다.

프로파일링과 Pyroscope를 이해하려면 [Pyroscope 소개](https://grafana.com/docs/pyroscope/latest/introduction/)를 참고하세요.

## 지원되는 기능

Pyroscope 데이터 소스는 다음 기능을 지원합니다.

| 기능 | 지원 여부 |
| ----------- | --------- |
| 메트릭 | 예 |
| 로그 | 아니요 |
| 트레이스 | 아니요 |
| 경보 | 아니요 |
| 어노테이션 | 아니요 |

Pyroscope 데이터 소스는 플레임 그래프로 시각화되는 프로파일링 데이터와 프로파일에서 도출된 시계열 메트릭을 반환합니다. 또한 트레이스에서 프로파일로 기능을 통해 추적 데이터와 통합됩니다.

## 시작하기

다음 문서는 Pyroscope 데이터 소스를 시작하는 데 도움이 됩니다.

- [Pyroscope 데이터 소스 설정하기](configure/index.md)
- [프로파일 데이터 쿼리하기](query-editor/index.md)
- [템플릿 변수](template-variables/index.md)
- [Pyroscope 데이터 소스 문제 해결하기](troubleshooting/index.md)

프로파일을 쿼리하기 전에 Pyroscope로 [프로파일을 전송하도록 애플리케이션을 설정하세요](https://grafana.com/docs/pyroscope/latest/configure-client/).

Pyroscope 데이터 소스의 프로파일링 데이터를 탐색하려면 Grafana Play에서 Grafana Profiles Drilldown을 사용해 보세요.

[Grafana Play: Grafana Profiles Drilldown](https://play.grafana.org/a/grafana-pyroscope-app/explore)

## 연속 프로파일링

코드 프로파일링은 오래된 관행이지만, 연속 프로파일링은 성능 모니터링에 대한 현대적이고 더 발전된 접근 방식입니다.

이 기법은 기존 프로파일에 두 가지 중요한 차원을 추가합니다.

시간
: 프로파일링 데이터가 _연속적으로_ 수집되어 과거의 어느 시점이든 성능 데이터를 쿼리할 수 있는 시간 중심 뷰를 제공합니다.

메타데이터
: 프로파일이 메타데이터로 보강되어 성능 데이터에 맥락의 깊이를 더합니다.

이러한 차원은 성능 프로파일의 상세한 특성과 결합되어 연속 프로파일링을 다른 것으로 대체하기 어려운 유용한 도구로 만듭니다.

### 플레임 그래프

플레임 그래프는 리소스 할당과 성능 병목을 시각화하는 데 도움이 됩니다. 이 시각화와 기능에 대한 자세한 내용은 [플레임 그래프 패널](../../visualizations/panels-visualizations/visualizations/flame-graph/index.md)을 참고하세요.

## Grafana Cloud 전용 기능

일부 Pyroscope 기능은 Grafana Cloud에서만 사용할 수 있습니다.

- **플레임 그래프 설명:** 플레임 그래프가 있는 뷰에서 Grafana Cloud는 성능 병목, 근본 원인, 권장 수정 방법을 설명하는 AI 기반 분석을 제공합니다. 자세한 내용은 [플레임 그래프 AI](https://grafana.com/docs/grafana-cloud/monitor-applications/profiles/flamegraph-ai/)를 참고하세요.
- **GitHub 줄 수준 인사이트:** GitHub 통합을 통해 Grafana Cloud는 프로파일링 데이터를 소스 코드에 매핑하고 줄 수준의 성능 인사이트를 보여 줍니다.

## 대시보드에 프로파일 통합하기

Pyroscope 데이터 소스를 사용하면 프로파일을 대시보드에 통합할 수 있습니다.
예를 들어 [플레임 그래프 패널](../../visualizations/panels-visualizations/visualizations/flame-graph/index.md)을 사용하여 플레임 그래프를 포함할 수 있습니다.

이 예제는 메모리 프로파일을 로그 및 메트릭 패널과 나란히 보여 주며, 관련 로그 및 메트릭과 함께 메모리 부족(OOM) 오류를 디버깅하는 데 도움이 됩니다.

[Image: 대시보드](https://grafana.com/static/img/pyroscope/grafana-pyroscope-dashboard-2023-11-30.png)

## 트레이스에서 프로파일로 기능을 사용하여 트레이스와 프로파일 데이터 시각화하기

Pyroscope 데이터 소스와 Tempo 데이터 소스를 사용하여 프로파일 데이터와 추적 데이터를 연결할 수 있습니다.

트레이스와 프로파일을 결합하면 트레이스 스팬에 대해 사용 가능한 경우 세밀한 줄 수준의 상세 정보를 볼 수 있습니다. 이를 통해 특정 요청뿐만 아니라 애플리케이션에서 병목을 일으키는 정확한 함수까지 짚어 낼 수 있습니다.

[Image: trace-profiler-view](https://grafana.com/static/img/pyroscope/pyroscope-trace-profiler-view-2023-11-30.png)

자세한 내용은 [트레이스에서 프로파일로 설정하기](configure-traces-to-profiles/index.md)와 [스팬 프로파일로 추적과 프로파일링 연결하기](https://grafana.com/docs/pyroscope/latest/configure-client/trace-span-profiles/)를 참고하세요.

[동영상](https://www.youtube.com/watch?v=AG8VzfFMLxo)

## Grafana CLI로 쿼리하기

Grafana CLI인 `gcx`를 사용하여 명령줄과 AI 코딩 에이전트에서 이 데이터 소스를 쿼리할 수 있습니다. `gcx`는 사용자와 에이전트에게 Grafana 데이터 소스에 대한 구조화된 터미널 기반 접근을 제공하며, 이는 자동화와 에이전트 주도 조사에 유용합니다.

`gcx`는 Grafana Cloud와 Grafana OSS 또는 Enterprise v12 이상을 지원합니다. 쿼리하기 전에 `gcx`를 설치하고 인증하세요. 설치, 설정, 전체 명령 레퍼런스는 [`gcx` CLI 문서](https://grafana.com/docs/grafana/latest/ai-tools/grafana-cli/gcx/)를 참고하세요.

예를 들어 Pyroscope 데이터 소스에 프로파일링 쿼리를 실행하려면 `gcx datasources pyroscope query`를 사용합니다.

```sh
gcx datasources pyroscope query -d <DATASOURCE_UID> '{service_name="frontend"}' \
  --profile-type process_cpu:cpu:nanoseconds:cpu:nanoseconds --since 1h
```

_`<DATASOURCE_UID>`_ 부분을 Pyroscope 데이터 소스의 UID로 바꾸세요. 쿼리는 레이블 선택기(`{service_name="frontend"}`), 프로파일 유형(`--profile-type`), 시간 범위(`--since`)를 받습니다.

## 관련 Pyroscope 문서

데이터 소스 외에 Pyroscope에 대한 자세한 내용은 다음 Pyroscope 제품 문서를 참고하세요.

- [Pyroscope 소개](https://grafana.com/docs/pyroscope/latest/introduction/): 연속 프로파일링과 Pyroscope의 작동 방식을 이해합니다.
- [프로파일을 전송하도록 클라이언트 설정하기](https://grafana.com/docs/pyroscope/latest/configure-client/): Pyroscope로 프로파일링 데이터를 전송하도록 애플리케이션을 계측합니다.
- [스팬 프로파일로 트레이스를 프로파일에 연결하기](https://grafana.com/docs/pyroscope/latest/configure-client/trace-span-profiles/): 트레이스 스팬을 프로파일링 데이터와 연관 짓습니다.
- [Pyroscope 배포하기](https://grafana.com/docs/pyroscope/latest/deploy-kubernetes/): 자체 관리형 Pyroscope 백엔드를 배포하고 실행합니다.
- [Pyroscope 서버 설정하기](https://grafana.com/docs/pyroscope/latest/configure-server/): 사용 가능한 서버 설정 매개변수를 참고합니다.
