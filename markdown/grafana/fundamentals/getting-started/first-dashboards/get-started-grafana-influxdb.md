<!-- 원문: https://grafana.com/docs/grafana/latest/fundamentals/getting-started/first-dashboards/get-started-grafana-influxdb/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Grafana와 InfluxDB 시작하기

[InfluxDB](https://www.influxdata.com/products/)는 [InfluxData](https://www.influxdata.com/)가 개발한 오픈 소스 시계열 데이터베이스(TSDB)입니다. 운영 모니터링, 애플리케이션 메트릭, IoT 센서 데이터, 실시간 분석 같은 분야에서 시계열 데이터를 빠르고 가용성 높게 저장하고 검색하는 데 최적화되어 있습니다.

#### InfluxDB 받기

[InfluxDB를 다운로드](https://portal.influxdata.com/downloads/)하여 로컬에 설치하거나 [InfluxDB Cloud](https://www.influxdata.com/products/influxdb-cloud/)에 가입할 수 있습니다. 일부 InfluxDB 버전에는 Windows 설치 프로그램이 없습니다.

#### 그 밖의 InfluxDB 소프트웨어 설치하기

[Telegraf를 설치](https://docs.influxdata.com/telegraf/v1.18/introduction/installation/)합니다. 이 도구는 InfluxDB로 메트릭을 가져오는 데 도움을 주는 에이전트입니다. 자세한 내용은 [Telegraf 문서](https://docs.influxdata.com/telegraf/v1.18/)를 참고하세요.

InfluxDB Cloud를 사용하기로 했다면 [InfluxDB Cloud CLI를 다운로드하여 설치](https://portal.influxdata.com/downloads/)해야 합니다. 이 도구를 사용하면 클라우드 계정에 명령줄 지시를 보낼 수 있습니다. 자세한 내용은 [Influx CLI 문서](https://docs.influxdata.com/influxdb/cloud/write-data/developer-tools/influx-cli/)를 참고하세요.

#### InfluxDB로 데이터 가져오기

로컬 머신에 InfluxDB를 다운로드하여 설치했다면 [빠른 시작](https://docs.influxdata.com/influxdb/v2.0/write-data/#quick-start-for-influxdb-oss) 기능을 사용하여 InfluxDB 메트릭을 시각화하세요.

클라우드 계정을 사용하는 경우 마법사가 초기 과정을 안내합니다. 자세한 내용은 [Telegraf 설정하기](https://docs.influxdata.com/influxdb/cloud/write-data/no-code/use-telegraf/#configure-telegraf)를 참고하세요.

##### Windows 사용자를 위한 참고 사항

Windows 사용자는 추가 조정이 필요할 수 있습니다. InfluxData 문서와 [Windows에서 Telegraf 사용하기](https://www.influxdata.com/blog/using-telegraf-on-windows/) 블로그 게시물에서 특별 지침을 찾아보세요. InfluxDB Cloud의 일반 시스템 모니터링 템플릿은 Windows와 호환되지 않습니다. InfluxDB Cloud로 시스템을 모니터링하는 Windows 사용자는 [Windows 시스템 모니터링 템플릿](https://github.com/influxdata/community-templates/tree/master/windows_system)을 사용해야 합니다.

#### Grafana에 InfluxDB 데이터 소스 추가하기

Grafana에는 둘 이상의 InfluxDB 데이터 소스를 정의할 수 있습니다.

1. [데이터 소스를 추가](../../../datasources/index.md#add-a-data-source)하는 일반 지침을 따릅니다.
1. 쿼리 언어로 InfluxQL과 Flux 중 무엇을 사용할지 결정합니다.
    - 선택한 쿼리 언어에 맞게 [데이터 소스를 설정](https://grafana.com/docs/grafana/latest/datasources/influxdb/configure/)합니다.
        쿼리 언어마다 고유한 데이터 소스 설정이 있습니다.
    - 각 언어에 고유한 쿼리 기능은 데이터 소스의 [쿼리 편집기 문서](https://grafana.com/docs/grafana/latest/datasources/influxdb/query-editor/)를 참고하세요.

##### InfluxDB 가이드

InfluxDB는 여러 제품 버전을 Grafana에 연결하는 방법에 대한 안내를 제공합니다.

- **InfluxDB OSS 또는 Enterprise 1.8+.** Flux를 켜려면 [InfluxDB 설정하기](https://docs.influxdata.com/influxdb/v1.8/administration/config/#flux-enabled-false.)를 참고하세요. 오른쪽 위에서 InfluxDB 버전을 선택합니다.
- **InfluxDB OSS 또는 Enterprise 2.x.** [InfluxDB와 함께 Grafana 사용하기](https://docs.influxdata.com/influxdb/v2.0/tools/grafana/)를 참고하세요. 오른쪽 위에서 InfluxDB 버전을 선택합니다.
- **InfluxDB Cloud.** [InfluxDB Cloud와 함께 Grafana 사용하기](https://docs.influxdata.com/influxdb/cloud/tools/grafana/)를 참고하세요.

##### 중요한 팁

- Grafana 토큰에 읽기 권한이 있는지 확인하세요. 없으면 인증 오류가 발생하고 Grafana를 InfluxDB에 연결할 수 없습니다.
- 버킷과 토큰 이름에 아포스트로피와 그 밖의 비표준 문자를 사용하지 마세요.
- 조직이나 버킷의 텍스트 이름이 동작하지 않으면 ID 번호를 사용해 보세요.
- InfluxDB에서 버킷 이름을 변경하면 Grafana와 Telegraf .conf 파일에서도 변경해야 합니다.

#### 쿼리 추가하기

이 단계는 Grafana에서 데이터 소스를 설정할 때 선택한 쿼리 언어에 따라 다릅니다.

##### InfluxQL 쿼리 언어

쿼리 편집기에서 **select measurement**를 클릭합니다.

[그림: InfluxQL 쿼리](https://grafana.com/static/img/docs/influxdb/influxql-query-7-5.png)

Grafana가 가능한 시리즈 목록을 표시합니다. 하나를 클릭하여 선택하면 Grafana가 사용 가능한 데이터를 그래프로 그립니다. 표시할 데이터가 없으면 다른 항목을 선택하거나 데이터 소스를 확인하세요.

##### Flux 쿼리 언어

간단한 Flux 쿼리를 만듭니다.

1. [패널을 추가](../../../visualizations/dashboards/build-dashboards/create-dashboard/index.md)합니다.
1. 쿼리 편집기에서 InfluxDB-Flux 데이터 소스를 선택합니다. 자세한 내용은 [쿼리](../../../visualizations/panels-visualizations/query-transform-data/index.md)를 참고하세요.
1. **Table** 시각화를 선택합니다.
1. 쿼리 편집기 텍스트 필드에 `buckets()`를 입력한 다음 쿼리 편집기 바깥쪽을 클릭합니다.

이 일반적인 쿼리는 버킷 목록을 반환합니다.

[그림: Flux 쿼리](https://grafana.com/static/img/docs/influxdb/flux-query-7-5.png)

InfluxDB Explore 뷰에서도 Flux 쿼리를 만들 수 있습니다.

1. 브라우저에서 InfluxDB 기본 UI에 로그인합니다(OSS는 보통 http://localhost:8086 과 같은 주소이고, InfluxDB Cloud는 https://cloud2.influxdata.com 을 사용합니다).
1. **Explore**를 클릭하여 Data Explorer를 엽니다.
1. InfluxDB Data Explorer는 Flux 쿼리를 만드는 두 가지 방법인 그래픽 쿼리 편집기와 스크립트 편집기를 제공합니다. 그래픽 쿼리 편집기를 사용하여 [쿼리를 만듭니다](https://docs.influxdata.com/influxdb/cloud/query-data/execute-queries/data-explorer/). 다음과 비슷하게 표시됩니다.

    [그림: InfluxDB Explore 쿼리](https://grafana.com/static/img/docs/influxdb/influx-explore-query-7-5.png)

1. **Script Editor**를 클릭하여 쿼리 텍스트를 보고, 다음과 비슷한 Flux 코드의 모든 줄을 복사합니다.

    [그림: InfluxDB Explore 스크립트 편집기](https://grafana.com/static/img/docs/influxdb/explore-query-text-7-5.png)

1. Grafana에서 [패널을 추가](../../../visualizations/dashboards/build-dashboards/create-dashboard/index.md)한 다음 Flux 코드를 쿼리 편집기에 붙여 넣습니다.
1. **Apply**를 클릭합니다. Flux 쿼리의 데이터가 있는 새 패널이 표시됩니다.

#### Grafana Explore에서 InfluxDB 메트릭 확인하기

Grafana 인스턴스에서 [Explore](../../../visualizations/explore/index.md) 뷰로 이동하여 모니터링하려는 메트릭을 실험하는 쿼리를 작성합니다. 여기에서 메트릭 수집과 관련된 문제를 디버깅할 수도 있습니다.

#### 대시보드 만들기 시작하기

이제 다 됐습니다! Explore와 Data Explorer를 사용하여 데이터를 실험하고, 마음에 드는 쿼리를 대시보드에 패널로 추가하세요. 즐겁게 사용하세요!

더 알아볼 수 있는 자료는 다음과 같습니다.

- Grafana 문서: [InfluxDB 데이터 소스](https://grafana.com/docs/grafana/latest/datasources/influxdb/)
- InfluxDB 문서: [Flux와 InfluxQL 비교](https://docs.influxdata.com/influxdb/v1.8/flux/flux-vs-influxql/)
