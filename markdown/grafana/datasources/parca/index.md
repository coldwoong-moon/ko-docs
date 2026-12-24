<!-- 원문: https://grafana.com/docs/grafana/latest/datasources/parca/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Parca 데이터 소스

!!! warning

    이 플러그인은 사용 중단되었으며 중요한 보안 업데이트만 받습니다. 지원은 2027년 1월 2일에 종료됩니다.

Parca는 CPU와 메모리 사용량을 줄 번호 수준까지, 시간의 흐름에 따라 분석하는 연속 프로파일링 데이터베이스입니다. Parca 데이터 소스를 사용하여 [Explore](../../visualizations/explore/index.md)에서 프로파일을 쿼리하고 프로파일링 대시보드를 만들 수 있습니다.

Parca 데이터 소스는 독립된 [grafana/grafana-parca-datasource](https://github.com/grafana/grafana-parca-datasource) 저장소에서 개발되고 릴리스됩니다. Grafana에는 번들로 포함되지 않으므로, 사용하기 전에 소스에서 빌드하고 수동으로 설치해야 합니다.

!!! note

    Parca 데이터 소스는 Grafana 플러그인 카탈로그에 게시되어 있지 않으며 Grafana Cloud에서 사용할 수 없습니다. Grafana CLI, **Plugins** 페이지, `plugins.preinstall` 설정 옵션으로는 설치할 수 없습니다.

연속 프로파일링과 애플리케이션을 계측하는 방법에 대해 알아보려면 [Parca 문서](https://www.parca.dev/docs)를 참고하세요.

Grafana에서 Parca 프로파일링 데이터를 사용하려면 다음을 수행해야 합니다.

1. 애플리케이션에서 프로파일을 스크레이프하도록 [Parca를 설정합니다](https://www.parca.dev/docs/quickstart).
1. Grafana 인스턴스에 [Parca 데이터 소스를 빌드하고 설치합니다](configure/index.md#install-the-data-source).
1. Grafana에서 [Parca 데이터 소스를 설정합니다](configure/index.md).
1. Explore의 쿼리 편집기를 사용하여 [프로파일링 데이터를 쿼리합니다](query-editor/index.md).

## 지원되는 Parca 버전

이 데이터 소스는 Parca v0.19 이상을 지원합니다.

## 지원되는 기능

| 기능 | 지원 여부 |
| ----------- | --------- |
| 프로파일 | 예 |
| 메트릭 | 예 |
| 경보 | 아니요 |
| 어노테이션 | 아니요 |

## 시작하기

다음 페이지는 Parca 데이터 소스를 시작하는 데 도움이 됩니다.

- [Parca 데이터 소스 설정하기](configure/index.md)
- [Parca 쿼리 편집기](query-editor/index.md)
- [템플릿 변수](template-variables/index.md)
- [Parca 데이터 소스 문제 해결하기](troubleshooting/index.md)

## 프로파일링 데이터 탐색하기

[Explore](../../visualizations/explore/index.md)는 Grafana에서 Parca 데이터와 상호 작용하는 주된 방법입니다. Explore를 사용하면 대시보드를 만들지 않고 프로파일과 메트릭을 쿼리할 수 있으며, **Both** 쿼리 유형을 선택하여 플레임 그래프와 시계열 데이터를 나란히 볼 수 있습니다.

## 대시보드에 프로파일 통합하기

Parca 데이터 소스를 사용하면 로그, 메트릭 같은 다른 신호와 함께 프로파일링 데이터를 대시보드에 포함할 수 있습니다. 예를 들어 CPU 프로파일을 보여 주는 [플레임 그래프 패널](../../visualizations/panels-visualizations/visualizations/flame-graph/index.md)을 요청 지연 시간을 추적하는 메트릭 패널 옆에 배치하여 성능 병목과 애플리케이션 동작을 연관 지을 수 있습니다.

## 업데이트

Parca 데이터 소스는 수동으로 설치하므로 Grafana가 대신 업데이트할 수 없습니다. 업데이트하려면 [grafana/grafana-parca-datasource](https://github.com/grafana/grafana-parca-datasource)에서 최신 변경 사항을 가져와 다시 빌드하고 플러그인 디렉터리의 내용을 교체합니다. 빌드 및 배포 단계는 [데이터 소스 설치하기](configure/index.md#install-the-data-source)를 참고하세요.

Parca 데이터 소스는 2027년 1월 2일까지 중요한 보안 업데이트만 받습니다. 그 날짜 이후에는 더 이상 업데이트를 받지 않습니다.

## 관련 자료

- [Parca 데이터 소스 저장소](https://github.com/grafana/grafana-parca-datasource)
- [공식 Parca 문서](https://www.parca.dev/docs)
- [Grafana 커뮤니티 포럼](https://community.grafana.com/)
