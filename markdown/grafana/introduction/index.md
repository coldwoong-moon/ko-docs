<!-- 원문: https://grafana.com/docs/grafana/latest/introduction/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Grafana 소개

[Grafana 오픈 소스 소프트웨어](https://grafana.com/oss/)를 사용하면 메트릭, 로그, 트레이스가 어디에 저장되어 있든 쿼리하고, 시각화하고, 경보를 설정하고, 탐색할 수 있습니다. Grafana OSS는 시계열 데이터베이스(TSDB) 데이터를 통찰을 주는 그래프와 시각화로 바꾸는 도구를 제공합니다. 또한 Grafana OSS 플러그인 프레임워크를 사용하면 NoSQL/SQL 데이터베이스, Jira나 ServiceNow 같은 티켓 도구, GitLab 같은 CI/CD 도구 등 다른 데이터 소스도 연결할 수 있습니다.

[Grafana를 설치](../setup-grafana/installation/index.md)하고 [Grafana 시작하기](../fundamentals/getting-started/first-dashboards/index.md)의 안내에 따라 첫 번째 대시보드를 설정한 후에는 요구 사항에 따라 선택할 수 있는 옵션이 많습니다. 예를 들어 스마트 홈에 대한 날씨 데이터와 통계를 보려면 [재생 목록](https://grafana.com/docs/grafana/latest/visualizations/dashboards/create-manage-playlists/)을 만들 수 있습니다. 기업의 관리자로서 여러 팀을 위해 Grafana를 관리하고 있다면 [프로비저닝](../administration/provisioning/index.md)과 [인증](https://grafana.com/docs/grafana/latest/setup-grafana/configure-access/configure-authentication/)을 설정할 수 있습니다.

다음 절에서는 Grafana 기능을 개괄하고, 더 자세히 알아볼 수 있도록 제품 문서 링크를 제공합니다. 더 많은 안내와 아이디어는 [Grafana 커뮤니티 포럼](https://community.grafana.com/)을 확인하세요.

## 메트릭, 로그, 트레이스 탐색하기

임시 쿼리와 동적 드릴다운으로 데이터를 탐색합니다. 화면을 분할하여 서로 다른 시간 범위, 쿼리, 데이터 소스를 나란히 비교할 수 있습니다. 자세한 내용은 [Explore](../visualizations/explore/index.md)를 참고하세요.

## 경보

Grafana Alerting을 사용하면 PagerDuty, SMS, 이메일, VictorOps, OpsGenie, Slack을 비롯한 여러 경보 알림 수단으로 경보를 보낼 수 있습니다.

다른 커뮤니케이션 채널을 선호한다면 경보 훅을 사용하여 약간의 코드로 다른 알림 수단을 만들 수 있습니다. 가장 중요한 메트릭에 대한 [경보 규칙](../alerting/alerting-rules/index.md)을 시각적으로 정의하세요.

## 어노테이션

여러 데이터 소스의 풍부한 이벤트로 그래프에 주석을 답니다. 이벤트 위에 마우스를 올리면 전체 이벤트 메타데이터와 태그를 볼 수 있습니다.

Grafana에서 그래프 마커로 표시되는 이 기능은 문제가 생겼을 때 데이터의 상관관계를 파악하는 데 유용합니다. 어노테이션은 그래프를 Control 키를 누른 채 클릭하고 텍스트를 입력하여 수동으로 만들거나, 임의의 데이터 소스에서 데이터를 가져와 만들 수 있습니다. 자세한 내용은 [어노테이션](../visualizations/dashboards/build-dashboards/annotate-visualizations/index.md)을 참고하세요.

## 대시보드와 플러그인 가져오기

공식 라이브러리에서 수백 개의 [대시보드](https://grafana.com/grafana/dashboards)와 [플러그인](https://grafana.com/grafana/plugins)을 찾아보세요. 커뮤니티 구성원의 열정과 추진력 덕분에 매주 새로운 항목이 추가됩니다.

## 대시보드 변수

[템플릿 변수](../visualizations/dashboards/variables/index.md)를 사용하면 다양한 용도로 재사용할 수 있는 대시보드를 만들 수 있습니다. 이러한 템플릿에서는 값이 하드코딩되지 않으므로, 예를 들어 프로덕션 서버와 테스트 서버가 있다면 둘 다에 같은 대시보드를 사용할 수 있습니다.

템플릿을 사용하면 예컨대 전체 데이터에서 북미 데이터로, 텍사스 데이터로, 그 이상으로 데이터를 드릴다운할 수 있습니다. 이러한 대시보드를 조직 내 여러 팀과 공유할 수도 있고, 널리 쓰이는 데이터 소스를 위한 훌륭한 대시보드 템플릿을 만들었다면 전체 커뮤니티에 기여하여 누구나 맞춤 설정하고 사용하게 할 수 있습니다.

## Grafana 설정하기

Grafana 관리자라면 [Grafana 설정 옵션](https://grafana.com/docs/grafana/latest/setup-grafana/configure-grafana/)과 [Grafana CLI](https://grafana.com/docs/grafana/latest/administration/cli/)를 충분히 익혀 두는 것이 좋습니다.

설정은 설정 파일과 환경 변수를 모두 다룹니다. 기본 포트, 로깅 수준, 이메일 IP 주소, 보안 등을 설정할 수 있습니다.

## 프로비저닝

클릭과 끌어서 놓기로 대시보드 하나를 만드는 일은 쉽지만, 많은 대시보드가 필요한 고급 사용자는 스크립트로 설정을 자동화하고 싶을 것입니다. Grafana에서는 무엇이든 스크립트로 작성할 수 있습니다.

예를 들어 새 Kubernetes 클러스터를 가동할 때, 적절한 서버, IP 주소, 데이터 소스가 미리 설정되고 사용자가 변경할 수 없도록 잠긴 Grafana를 스크립트로 자동 가동할 수도 있습니다. 이는 많은 대시보드를 통제하는 방법이기도 합니다. 자세한 내용은 [프로비저닝](../administration/provisioning/index.md)을 참고하세요.

## 인증

Grafana는 LDAP, OAuth 등 다양한 인증 방법을 지원하며, 사용자를 조직에 매핑할 수 있게 해 줍니다. 자세한 내용은 [사용자 인증 개요](https://grafana.com/docs/grafana/latest/setup-grafana/configure-access/configure-authentication/)를 참고하세요.

Grafana Enterprise에서는 사용자를 팀에 매핑할 수도 있습니다. 회사에 자체 인증 시스템이 있다면 Grafana에서 내부 시스템의 팀을 Grafana의 팀에 매핑할 수 있습니다. 이렇게 하면 각 팀에 지정된 대시보드에 대한 접근 권한을 자동으로 부여할 수 있습니다. 자세한 내용은 [Grafana Enterprise](grafana-enterprise.md)를 참고하세요.

## 권한

하나의 Grafana와 여러 팀을 둔 조직은 업무를 분리하면서도 대시보드를 공유할 수 있기를 원하는 경우가 많습니다. 사용자 팀을 만든 다음 [폴더와 대시보드](https://grafana.com/docs/grafana/latest/administration/user-management/manage-dashboard-permissions/)에 권한을 설정할 수 있으며, [Grafana Enterprise](grafana-enterprise.md)를 사용하는 경우 [데이터 소스 수준](../administration/data-source-management/index.md#data-source-permissions)까지 권한을 설정할 수 있습니다.

## 그 밖의 Grafana Labs OSS 프로젝트

Grafana 외에도 Grafana Labs는 다음과 같은 오픈 소스 프로젝트를 제공합니다.

**Grafana Loki:** Grafana Loki는 완전한 기능을 갖춘 로깅 스택으로 구성할 수 있는 오픈 소스 구성 요소 모음입니다. 자세한 내용은 [Grafana Loki 문서](https://grafana.com/docs/loki/latest/)를 참고하세요.

**Grafana Tempo:** Grafana Tempo는 사용하기 쉬운 대용량 오픈 소스 분산 트레이싱 백엔드입니다. 자세한 내용은 [Grafana Tempo 문서](https://grafana.com/docs/tempo/latest/?pg=oss-tempo&plcmt=hero-txt/)를 참고하세요.

**Grafana Mimir:** Grafana Mimir는 Prometheus를 위한 확장 가능한 장기 스토리지를 제공하는 오픈 소스 소프트웨어 프로젝트입니다. Grafana Mimir에 대한 자세한 내용은 [Grafana Mimir 문서](https://grafana.com/docs/mimir/latest/)를 참고하세요.

**Grafana Pyroscope:** Grafana Pyroscope는 연속 프로파일링 데이터를 집계하기 위한 오픈 소스 소프트웨어 프로젝트입니다. 연속 프로파일링은 워크로드의 리소스(예: CPU, 메모리) 사용량을 코드 줄 번호 수준까지 파악할 수 있게 해 주는 관측 가능성 신호입니다. Grafana Pyroscope에 대한 자세한 내용은 [Grafana Pyroscope 문서](https://grafana.com/docs/pyroscope/latest/)를 참고하세요.

**Grafana Faro:** Grafana Faro는 웹 애플리케이션에 내장되어 성능 메트릭, 로그, 예외, 이벤트, 트레이스 등 실제 사용자 모니터링(RUM) 데이터를 수집하는 오픈 소스 JavaScript 에이전트입니다. Grafana Faro 사용에 대한 자세한 내용은 [Grafana Faro 문서](https://grafana.com/docs/grafana-cloud/monitor-applications/frontend-observability/faro-web-sdk/)를 참고하세요.

**Grafana Beyla:** Grafana Beyla는 애플리케이션 관측 가능성을 위한 eBPF 기반 애플리케이션 자동 계측 도구입니다. eBPF를 사용하여 애플리케이션 실행 파일과 OS 네트워킹 계층을 자동으로 검사하고, Linux HTTP/S 및 gRPC 서비스에 대한 웹 트랜잭션 관련 기본 트레이스 스팬과 RED(Rate-Errors-Duration) 메트릭을 수집합니다. 모든 데이터 수집은 애플리케이션 코드나 설정을 수정하지 않고 이루어집니다. Grafana Beyla에 대한 자세한 내용은 [Grafana Beyla 문서](https://grafana.com/docs/beyla/latest/)를 참고하세요.

**Grafana Alloy:** Grafana Alloy는 [OpenTelemetry](https://opentelemetry.io/)(OTel) Collector의 유연하고 성능이 뛰어나며 공급업체 중립적인 배포판입니다.
OpenTelemetry(OTel), Prometheus 등 가장 널리 쓰이는 오픈 소스 관측 가능성 표준과 완전히 호환됩니다.
Grafana Alloy에 대한 자세한 내용은 [Grafana Alloy 문서](https://grafana.com/docs/alloy/latest/)를 참고하세요.

**Grafana k6:** Grafana k6는 엔지니어링 팀이 성능 테스트를 쉽고 생산적으로 할 수 있게 해 주는 오픈 소스 부하 테스트 도구입니다. Grafana k6에 대한 자세한 내용은 [Grafana k6 문서](https://grafana.com/docs/k6/latest/)를 참고하세요.

**Grafana OnCall:** Grafana OnCall은 팀이 협업을 개선하고 인시던트를 더 빨리 해결하도록 돕기 위해 만들어진 오픈 소스 인시던트 대응 관리 도구입니다. Grafana OnCall에 대한 자세한 내용은 [Grafana OnCall 문서](https://grafana.com/docs/oncall/latest/)를 참고하세요.

## 연락하고 기여하기

질문하고, 문제를 보고하고, 변경을 제안할 때는 알맞은 곳을 이용하세요.

- **GitHub 이슈와 풀 리퀘스트**: Grafana 코어와 유지 관리되는 플러그인의 재현 가능한 버그, 작고 실행 가능한 기능 요청, 풀 리퀘스트를 통한 코드나 문서 변경에 사용합니다. 일반적인 '어떻게 하나요' 질문은 피하세요. 보안 문제는 [보안 정책](https://github.com/grafana/grafana/security/policy)을 따르세요.
- **Grafana 커뮤니티 포럼**: 질문, 문제 해결, 모범 사례, 플러그인 개발 Q&A, 초기 아이디어 논의에 사용합니다. 포럼은 검색 가능한 공개 지식 베이스를 만들어 같은 문제와 질문이 있는 다른 사람을 돕습니다. 확실하지 않다면 여기에서 시작하세요: [Grafana 커뮤니티 포럼](https://community.grafana.com/).
- **Grafana 커뮤니티 Slack**: 빠르고 시급한 대화와 네트워킹에 사용합니다. 긴 문제 해결이나 결정에는 Slack에 의존하지 마세요. 공개 기록이 남도록 결과를 포럼 주제나 GitHub 이슈/PR에 다시 공유하세요: [Grafana 커뮤니티 Slack](https://slack.grafana.com).

!!! note

    **어디에서 시작해야 할지 모르겠나요?** 포럼에 새 주제를 여세요! GitHub 이슈나 풀 리퀘스트가 더 적절하다면 유지 관리자와 커뮤니티 구성원이 안내해 줄 것입니다.

자세한 내용은 [Grafana에 기여하기](https://grafana.com/docs/grafana/latest/developer-resources/contribute/)를 참고하세요.

## 자주 묻는 질문

### Grafana란 무엇이며 어디에 사용하나요?

Grafana는 메트릭, 로그, 트레이스가 어디에 저장되어 있든 이를 쿼리하고, 시각화하고, 경보를 설정하기 위한 오픈 소스 소프트웨어입니다.
인프라와 애플리케이션 모니터링, 관측 가능성, 운영 대시보드에 사용됩니다.
Grafana는 시계열 데이터를 그래프로 바꾸며, 많은 데이터 소스에 연결하는 플러그인 프레임워크를 갖추고 있어 메트릭, 로그, 트레이스를 한곳에 모을 수 있습니다.

### Grafana는 오픈 소스이며 무료로 사용할 수 있나요?

네, Grafana는 오픈 소스이며 무료로 사용할 수 있습니다.
Grafana OSS를 다운로드하여 비용 없이 직접 호스팅할 수 있습니다.
Grafana Labs는 같은 코어를 기반으로 만든 두 가지 상용 에디션도 제공합니다. 엔터프라이즈 기능, 플러그인, 지원을 추가한 자체 관리형 에디션인 Grafana Enterprise와 무료 티어를 포함하는 완전 관리형 서비스인 Grafana Cloud입니다.
Grafana OSS로 시작하고 필요가 커지면 Enterprise나 Cloud로 옮길 수 있습니다.

### Grafana OSS, Grafana Enterprise, Grafana Cloud의 차이점은 무엇인가요?

Grafana OSS, Grafana Enterprise, Grafana Cloud는 같은 Grafana 코어를 공유하지만 호스팅 방식과 포함된 내용이 다릅니다.
Grafana OSS는 직접 실행하고 유지 관리하는 무료 자체 관리형 오픈 소스 에디션입니다.
Grafana Enterprise도 자체 관리형이지만 엔터프라이즈 데이터 소스 플러그인, 보고, 향상된 접근 제어, 공식 지원 같은 상용 기능을 추가합니다.
Grafana Cloud는 Grafana Labs가 호스팅하는 완전 관리형 플랫폼으로, Grafana에 메트릭, 로그, 트레이스 백엔드를 묶고 무료 티어를 포함하므로 스택을 직접 실행할 필요가 없습니다.
