<!-- 원문: https://grafana.com/docs/grafana/latest/setup-grafana/installation/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Grafana 설치하기

이 페이지에는 Grafana를 설치하기 위한 최소 하드웨어 및 소프트웨어 요구 사항이 나열되어 있습니다.

Grafana를 실행하려면 지원되는 운영 체제, 최소 요구 사항을 충족하거나 초과하는 하드웨어, 지원되는 데이터베이스, 지원되는 브라우저가 있어야 합니다.

다음 동영상은 이 문서에 설명된 대로 다양한 운영 체제에 Grafana를 설치하는 단계와 일반적인 명령을 안내합니다.

[동영상](https://www.youtube.com/watch?v=f-x_p2lvz8s)

Grafana는 동작하기 위해 다른 오픈 소스 소프트웨어에 의존합니다. Grafana가 사용하는 오픈 소스 소프트웨어 목록은 [package.json](https://github.com/grafana/grafana/blob/main/package.json)을 참고하세요.

## 지원되는 운영 체제

Grafana는 다음 운영 체제를 지원합니다.

- [Debian 또는 Ubuntu](debian/index.md)
- [RHEL 또는 Fedora](redhat-rhel-fedora/index.md)
- [SUSE 또는 openSUSE](suse-opensuse/index.md)
- [macOS](mac/index.md)
- [Windows](windows/index.md)

!!! note

    다른 운영 체제에 Grafana를 설치할 수는 있지만 권장되거나 지원되지 않습니다.

## 하드웨어 권장 사항

Grafana에는 다음과 같은 최소 시스템 리소스가 필요합니다.

- 최소 권장 메모리: 512 MB
- 최소 권장 CPU: 1코어

일부 기능에는 더 많은 메모리나 CPU가 필요할 수 있습니다. 자세한 내용은 다음 크기 산정 지침을 참고하세요.

### 배포 크기 산정하기

이 크기 산정 지침은 Grafana 서버 프로세스, 즉 UI, 데이터 소스 프록시, 경보 엔진, 이미지 렌더러만 다룹니다. 데이터 소스에 필요한 리소스는 고려하지 않습니다. Prometheus나 Grafana Mimir 같은 메트릭 저장소, Grafana Loki 같은 로그 저장소, Grafana Tempo 같은 트레이스 백엔드에는 각각 자체 하드웨어 및 용량 요구 사항이 있습니다. 지침은 [Grafana Mimir 용량 계획하기](https://grafana.com/docs/mimir/latest/manage/run-production-environment/planning-capacity), [Loki 클러스터 크기 산정하기](https://grafana.com/docs/loki/latest/setup/size), [Tempo 배포 계획하기](https://grafana.com/docs/tempo/latest/set-up-for-tracing/setup-tempo/plan/)를 참고하세요.

Grafana의 리소스 요구량을 가장 직접적으로 좌우하는 요소는 네 가지입니다.

- **동시 사용자:** 쿼리를 실행하거나 패널을 새로 고치게 하는 활성 동시 브라우저 세션입니다. CPU와 메모리 부하의 주된 원인입니다. Grafana를 열어 두었지만 대시보드를 적극적으로 보지 않는 사용자는 해당 대시보드에 자동 새로 고침이 활성화되어 있지 않은 한 부하를 거의 일으키지 않습니다.
- **경보 규칙:** 경보 스케줄러에 가해지는 백그라운드 평가 부하입니다. 평가 간격이 짧은 규칙이 많으면 사용자 활동과 관계없이 CPU가 포화될 수 있습니다. Grafana OSS에서 경보 엔진은 UI 및 데이터 소스 프록시와 같은 프로세스에서 실행되므로 경보로 인한 CPU 포화는 대시보드 쿼리 성능과 직접 경쟁합니다. 이것이 Large 규모에서 경보 평가를 전용 인스턴스로 격리하는 것이 중요한 이유입니다. 자세한 내용은 [성능 고려 사항과 제한 사항](https://grafana.com/docs/grafana/latest/alerting/set-up/performance-limitations/)을 참고하세요.
- **데이터 소스:** 프록시된 데이터 소스 연결의 수도 중요하지만 유형이 더 중요합니다. MySQL, PostgreSQL, Microsoft SQL Server 같은 대부분의 SQL 소스처럼 Grafana 백엔드 데이터 소스 프록시를 사용하는 플러그인은 서버에서 쿼리마다 열린 연결을 유지합니다. Prometheus나 Graphite 같은 풀 기반 메트릭 소스는 더 효율적으로 쿼리되며 Grafana 프로세스에 가하는 부하가 적습니다. 특정 공개 API나 Infinity 소스 같은 일부 플러그인은 쿼리를 브라우저에서 직접 실행하며 플러그인 설정과 인증 요구 사항에 따라 서버 측 부하를 일으키지 않을 수 있습니다. 많이 쿼리되는 프록시된 SQL 데이터 소스가 다섯 개인 배포는 Prometheus 소스가 스무 개인 배포보다 더 많은 리소스가 필요할 수 있습니다.
- **대시보드와 패널:** 패널 수와 새로 고침 간격이 함께 쿼리 처리량을 결정합니다. 패널 30개를 10초마다 새로 고치는 대시보드는 1분마다 새로 고치는 같은 대시보드보다 약 여섯 배의 쿼리 부하를 생성합니다. 패널이 많고 새로 고침 간격이 짧은 대시보드는 단순한 대시보드 수가 나타내는 것보다 한 등급 높게 취급해야 합니다. Grafana Enterprise에는 쿼리 캐싱이 포함되어 있어 많은 사용자가 같은 대시보드를 동시에 볼 때 이 배수를 크게 줄이고 배포를 한 등급 낮출 수 있습니다.

배포가 초기 크기를 넘어서게 되는 가장 일반적인 두 가지 이유는 이미지 렌더링과 짧은 간격의 많은 경보 규칙입니다. 다중 조직 구성과 SSO 또는 LDAP 디렉터리 동기화는 배포를 다음 등급으로 밀어 올릴 수 있는 오버헤드를 추가합니다.

### 배포 등급

아래 표를 사용하여 워크로드에 해당하는 등급을 식별한 다음 해당하는 하드웨어 기준을 참고하세요.

| 등급 | 동시 사용자 | 경보 규칙 | 데이터 소스 | 대시보드 |
| ------ | ---------------- | ----------- | ------------ | ----------- |
| Small  | < 25             | < 100       | < 5          | < 200       |
| Medium | 25 – 200         | 100 – 1,000 | 5 – 25       | 200 – 2,000 |
| Large  | 200+             | 1,000+      | 25+          | 2,000+      |

대시보드 수 임계값은 대시보드당 패널이 대략 10~20개이고 새로 고침 간격이 30초 이상이라고 가정합니다. 패널이 더 많거나 새로 고침 간격이 더 짧은 대시보드는 그에 비례하여 더 많은 쿼리 부하를 생성하므로 더 높은 등급으로 가중해야 합니다. 마찬가지로 데이터 소스 수는 다양한 소스 유형이 섞여 있다고 가정합니다. 프록시된 SQL 소스에 크게 의존하는 배포는 다음 상위 등급으로 계획해야 합니다.

이러한 임계값은 출발점입니다. 프로덕션 하드웨어를 확정하기 전에 실제 대시보드 복잡성, 패널 수, 새로 고침 빈도를 반영하는 부하 테스트로 크기 산정을 검증하세요. 현재 워크로드에 맞춰 크기를 정하고 트래픽 급증과 성장을 위한 여유를 포함하세요.

#### Small

Small 배포는 소규모 팀, 내부 도구, 트래픽이 적은 환경에 적합합니다.

| 리소스 | 최소 |
| --------- | ------------------------------ |
| CPU | 2코어 |
| 메모리 | 2 – 4 GB |
| 디스크 | 10 – 20 GB SSD(데이터베이스 호스트) |
| 인스턴스 | 1 |

**데이터베이스:** SQLite는 로컬 개발과 소규모 평가 인스턴스에 적합하지만 프로덕션 환경에는 권장되지 않습니다. 프로덕션에서 사용하려면 더 높은 안정성과 성장 용량을 위해 외부 MySQL이나 PostgreSQL 인스턴스를 고려하세요. 자세한 내용은 [지원되는 데이터베이스](#supported-databases)를 참고하세요.

**이미지 렌더링:** 선택 사항이며, 가볍게 사용하는 경우 같은 호스트에서 실행할 수 있습니다. [이미지 렌더링 설정하기](https://grafana.com/docs/grafana/latest/setup-grafana/image-rendering/)를 참고하세요.

#### Medium

Medium 배포는 공유 팀 환경과 부서 단위 관측 가능성 플랫폼에 적합합니다.

| 리소스 | 권장 사항 |
| --------- | ------------------------------ |
| CPU | 4 – 8코어 |
| 메모리 | 8 – 16 GB |
| 디스크 | 20 – 50 GB SSD(데이터베이스 호스트) |
| 인스턴스 | 2(부하 분산) |

**데이터베이스:** SQLite는 프로덕션 환경에 권장되지 않으며 이 등급에는 적합하지 않습니다. 외부 MySQL이나 PostgreSQL 데이터베이스를 사용하세요. 외부 데이터베이스 선택에 대한 지침은 [지원되는 데이터베이스](#supported-databases)를 참고하세요.

**이미지 렌더링:** 이미지 렌더러를 별도의 프로세스나 컨테이너로 실행합니다. 각 렌더러 작업자는 약 1 GB의 메모리를 사용하므로 그에 맞게 렌더러 호스트의 크기를 정하세요. [이미지 렌더링 설정하기](https://grafana.com/docs/grafana/latest/setup-grafana/image-rendering/)를 참고하세요.

**고가용성:** Grafana 인스턴스를 두 개 이상 실행하는 경우 요청 사이에 사용자가 로그아웃되지 않도록 Redis 세션 저장소를 설정하거나 부하 분산기에서 고정 세션을 활성화하세요. [고가용성을 위해 Grafana 설정하기](https://grafana.com/docs/grafana/latest/setup-grafana/set-up-for-high-availability/)를 참고하세요.

#### Large

Large 배포는 조직 전체 플랫폼과 트래픽이 많은 프로덕션 환경에 적합합니다.

| 리소스 | 권장 사항 |
| --------- | ----------------------------------------------------------------- |
| CPU | 인스턴스당 8 – 16코어 이상 |
| 메모리 | 인스턴스당 16 – 32 GB 이상 |
| 디스크 | 50 GB 이상의 SSD, 높은 초당 I/O 작업 수(IOPS)(데이터베이스 호스트) |
| 인스턴스 | 3개 이상(부하 분산) |
| 네트워크 | 10 Gbps 이상 |

**데이터베이스:** SQLite는 프로덕션 환경에 권장되지 않으며 이 등급에는 적합하지 않습니다. 고가용성 MySQL이나 PostgreSQL 클러스터를 강력히 권장합니다. [지원되는 데이터베이스](#supported-databases)를 참고하세요.

**이미지 렌더링:** Grafana 인스턴스와 격리된, 여러 작업자가 있는 전용 렌더러 집합을 실행합니다. 각 렌더러 작업자는 약 1 GB의 메모리를 사용합니다. [이미지 렌더링 설정하기](https://grafana.com/docs/grafana/latest/setup-grafana/image-rendering/)를 참고하세요.

**경보 평가:** 경보 규칙이 1,000개를 넘거나 평가 간격이 1분 미만으로 짧으면 경보 평가가 CPU를 포화시켜 같은 인스턴스의 대시보드 쿼리 성능을 저하시킬 수 있습니다. 이를 방지하려면 경보 평가를 [원격 평가 모드](../../alerting/index.md)의 전용 Grafana 인스턴스 하나 이상으로 격리하세요. [성능 고려 사항과 제한 사항](https://grafana.com/docs/grafana/latest/alerting/set-up/performance-limitations/)을 참고하세요.

**고가용성:** 고정 세션이나 공유 Redis 세션 저장소가 필요합니다. [고가용성을 위해 Grafana 설정하기](https://grafana.com/docs/grafana/latest/setup-grafana/set-up-for-high-availability/)를 참고하세요.

**데이터 소스 지연 시간:** Grafana 인스턴스와 데이터 소스 사이의 네트워크 홉을 최소화하세요. 이 규모에서는 데이터베이스와 데이터 소스로의 지연 시간이 짧은 연결이 중요합니다.

**배포 모델:** Redis 클러스터, 렌더러 집합, 고가용성 데이터베이스와 함께 세 개 이상의 Grafana 인스턴스를 관리하는 일은 베어메탈에서 운영상 복잡해집니다. 이 등급에서는 Kubernetes가 이러한 운영 부담을 크게 줄여 줍니다. 지침은 [Kubernetes에 Grafana 배포하기](kubernetes/index.md)와 [Grafana Helm 차트](helm/index.md)를 참고하세요.

## 지원되는 데이터베이스 {#supported-databases}

Grafana에는 사용자, 데이터 소스, 대시보드 같은 설정 데이터를 저장할 데이터베이스가 필요합니다. 정확한 요구 사항은 Grafana 설치 규모와 사용하는 기능에 따라 다릅니다.

Grafana는 다음 데이터베이스를 지원합니다.

- [SQLite 3](https://www.sqlite.org/index.html)
- [MySQL 8.0+](https://www.mysql.com/support/supportedplatforms/database.html)
- [PostgreSQL 12+](https://www.postgresql.org/support/versioning/)

기본적으로 Grafana는 Grafana 설치 위치에 저장되는 내장 SQLite 데이터베이스를 사용합니다. 나중에 다른 데이터베이스로 마이그레이션해야 하는 경우 데이터베이스 스키마와 데이터 마이그레이션은 고객이 관리하는 작업이며 Grafana 지원 범위에 포함되지 않습니다.

!!! caution

    SQLite는 프로덕션 환경에 권장되지 않습니다. 로컬 개발과 소규모 평가 인스턴스에는 적합하지만 프로덕션 워크로드에 맞게 확장되지 않습니다. [고가용성](https://grafana.com/docs/grafana/latest/setup-grafana/set-up-for-high-availability/)을 원하면 MySQL이나 PostgreSQL 데이터베이스를 사용해야 합니다. `grafana.ini` 파일 안에서 데이터베이스 설정 매개변수를 정의하는 방법에 대한 정보는 [[database]](https://grafana.com/docs/grafana/latest/setup-grafana/configure-grafana/#database)를 참고하세요.

Grafana는 Grafana 버전이 출시되는 시점에 해당 프로젝트가 공식적으로 지원하는 데이터베이스 버전을 지원합니다. Grafana 버전의 지원이 종료되면 Grafana Labs는 해당 데이터베이스 버전에 대한 지원도 중단할 수 있습니다. 각 프로젝트의 지원 정책은 위의 링크를 참고하세요.

!!! note

    PostgreSQL 버전 10.9, 11.4, 12-beta2는 해당 버전을 Grafana와 함께 사용할 수 없게 하는 버그(PostgreSQL 프로젝트에서 [bug #15865](https://www.postgresql.org/message-id/flat/15865-17940eacc8f8b081%40postgresql.org)로 추적)의 영향을 받습니다. 이 버그는 더 최신 버전의 PostgreSQL에서 수정되었습니다.

!!! note

    Grafana 바이너리와 이미지는 즉시 대체 가능하다거나 API를 최대한 복제한다고 주장하더라도 지원되지 않는 데이터베이스에서는 동작하지 않을 수 있습니다.
    [BoringCrypto](https://pkg.go.dev/crypto/internal/boring)로 빌드된 바이너리와 이미지에는 다른 Grafana 배포판과 다른 문제가 있을 수 있습니다.

> Grafana는 고가용성 장애 조치 시나리오나 서버리스 AWS Aurora MySQL처럼 읽기 전용 MySQL 서버에 의존할 때 오류를 보고할 수 있습니다. 이는 알려진 문제이며, 자세한 내용은 [issue #13399](https://github.com/grafana/grafana/issues/13399)를 참고하세요.

## 지원되는 웹 브라우저

Grafana는 다음 브라우저의 현재 버전을 지원합니다. 이러한 브라우저의 이전 버전은 지원되지 않을 수 있으므로 Grafana를 사용할 때는 항상 최신 브라우저 버전으로 업그레이드해야 합니다.

!!! note

    브라우저에서 JavaScript를 활성화하세요. 브라우저에서 JavaScript를 활성화하지 않고 Grafana를 실행하는 것은 지원되지 않습니다.

- Chrome/Chromium
- Firefox
- Safari
- Microsoft Edge

## 자주 묻는 질문

### Grafana는 어떤 운영 체제를 지원하나요?

Grafana는 Debian과 Ubuntu, RHEL과 Fedora, SUSE와 openSUSE, macOS, Windows를 지원합니다.
Docker를 사용하여 컨테이너에서 Grafana를 실행하거나 Grafana Helm 차트로 Kubernetes에 배포할 수도 있습니다.
다른 운영 체제에 Grafana를 설치할 수는 있지만 권장되거나 지원되지 않습니다.
플랫폼별 단계는 사용하는 운영 체제의 설치 가이드를 참고하세요.

### Grafana를 실행하기 위한 하드웨어 권장 사항은 무엇인가요?

Grafana에는 최소 512 MB의 메모리와 CPU 코어 1개가 필요하지만, 이는 프로덕션 목표가 아니라 평가를 위한 최저 기준입니다.
실제 요구 사항은 동시 사용자, 경보 규칙의 수와 평가 빈도, 데이터 소스의 수와 유형, 패널 수와 대시보드 새로 고침 간격이라는 네 가지 요소에 따라 결정됩니다.
문서에서는 워크로드를 Small, Medium, Large 등급으로 나누고 각각의 하드웨어 기준을 제시합니다.
예를 들어 소규모 배포는 2코어와 2~4 GB의 메모리로 시작하지만, 대규모 배포는 각각 8~16코어 이상과 16~32 GB 이상의 메모리를 갖춘 여러 부하 분산 인스턴스를 실행합니다.
이 지침은 Grafana 서버 프로세스만 다룹니다.
Grafana Mimir, Grafana Loki, Grafana Tempo 같은 메트릭, 로그, 트레이스 백엔드에는 자체 용량 요구 사항이 있으므로 데이터 소스는 고려하지 않습니다.
등급을 출발점으로 삼고 프로덕션 하드웨어를 확정하기 전에 실제 대시보드를 반영하는 부하 테스트로 검증하세요.
자세한 내용은 배포 크기 산정하기를 참고하세요.

### Grafana를 실행하려면 어떤 리소스가 필요한가요?

Grafana를 실행하려면 네 가지가 필요합니다.

- 지원되는 운영 체제.
- 최소 요구 사항을 충족하거나 초과하는 하드웨어.
- 지원되는 데이터베이스.
- 지원되는 브라우저.

그 외에 워크로드에 따라 확장되는 구성 요소를 계획하세요.

- 소규모 평가 인스턴스를 넘어서는 모든 경우를 위한 외부 MySQL 또는 PostgreSQL 데이터베이스.
- 이미지 렌더링을 위한 별도의 호스트나 컨테이너.
    각 렌더러 작업자는 약 1 GB의 메모리를 사용합니다.
- 고가용성을 위해 Grafana 인스턴스를 둘 이상 실행하는 경우 고정 세션 또는 공유 Redis 세션 저장소.

데이터 소스의 크기는 Grafana 자체와 별도로 산정된다는 점을 기억하세요.

### Grafana는 어떤 데이터베이스를 지원하나요?

Grafana는 사용자, 데이터 소스, 대시보드 등 자체 설정 데이터를 데이터베이스에 저장하며 다음을 지원합니다.

- SQLite 3.
- MySQL 8.0 이상.
- PostgreSQL 12 이상.

새 설치는 기본적으로 Grafana 설치 디렉터리에 저장되는 내장 SQLite 데이터베이스를 사용합니다.
SQLite는 로컬 개발과 소규모 평가 인스턴스에 적합하지만 프로덕션에는 권장되지 않으며, 고가용성에는 MySQL이나 PostgreSQL이 필요합니다.
Grafana는 특정 Grafana 버전이 출시되는 시점에 업스트림에서 공식적으로 지원하는 데이터베이스 버전을 지원하므로, 해당 Grafana 버전의 지원이 종료되면 데이터베이스 버전에 대한 지원도 중단될 수 있습니다.
데이터베이스 간 마이그레이션은 고객이 관리하는 작업이며 Grafana 지원 범위에 포함되지 않으므로 확장하기 전에 백엔드를 선택하세요.
이는 Grafana가 시각화를 위해 쿼리하는 데이터 소스와는 별개이며, 데이터 소스는 데이터 소스 문서에서 다룹니다.
