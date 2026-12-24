<!-- 원문: https://grafana.com/docs/grafana/latest/as-code/terraform/cloud-products/terraform-knowledge-graph/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Terraform으로 Knowledge Graph 관리하기

Terraform을 사용하여 Grafana Cloud Knowledge Graph 리소스를 코드로 관리합니다. 코드형 인프라 모범 사례에 따라 Knowledge Graph 스택, 통지 알림, 억제된 어설션, 사용자 지정 모델 규칙, 로그 설정, 임곗값 설정을 구성합니다.

---

## 개요

Terraform을 사용하면 [Grafana Cloud Knowledge Graph](https://grafana.com/docs/grafana-cloud/knowledge-graph/) 리소스를 코드형 인프라로 관리할 수 있습니다. Terraform으로 스택 온보딩, 알림 규칙, 억제 정책, 엔터티 모델, 로그·트레이스·프로파일 상관관계, 임곗값을 포함한 Knowledge Graph 설정을 정의하고, 버전을 관리하고, 배포할 수 있습니다.

## 살펴보기

- [Terraform 시작하기](getting-started.md): Knowledge Graph 리소스를 관리하기 위해 Terraform 프로바이더를 설정하고 환경을 구성하는 방법을 알아봅니다.
- [Knowledge Graph 스택](knowledge-graph-stack.md): 토큰 프로비저닝, 데이터 세트 설정, 스택 활성화로 Knowledge Graph 스택을 구성합니다.
- [통지 알림](notification-alerts.md): Knowledge Graph에서 알림이 처리되고 라우팅되는 방식을 관리하도록 통지 알림을 설정합니다.
- [억제된 어설션](suppressed-assertions.md): 유지 관리 기간이나 테스트 중에 특정 알림을 일시적으로 비활성화하는 억제 규칙을 정의합니다.
- [사용자 지정 모델 규칙](custom-model-rules.md): 사용자 지정 엔터티 모델을 생성하고 Prometheus 쿼리를 기반으로 엔터티를 발견하는 방법을 정의합니다.
- [로그 설정](log-configurations.md): 데이터 소스 매핑과 필터링 옵션을 사용하여 로그 데이터와 엔터티의 상관관계를 설정합니다.
- [트레이스 설정](trace-configurations.md): 데이터 소스 매핑과 필터링 옵션을 사용하여 트레이스 데이터와 엔터티의 상관관계를 설정합니다.
- [프로파일 설정](profile-configurations.md): 데이터 소스 매핑과 필터링 옵션을 사용하여 프로파일 데이터와 엔터티의 상관관계를 설정합니다.
- [임곗값](thresholds.md): 서비스를 모니터링하기 위해 요청, 리소스, 상태 어설션의 사용자 지정 임곗값을 설정합니다.
- [Prometheus 규칙](prometheus-rules.md): 메트릭 데이터에 대해 평가되는 사용자 지정 Prometheus 기록 규칙과 알림 규칙을 정의합니다.

---

## 관련 자료

- [Grafana Terraform 프로바이더 문서](https://registry.terraform.io/providers/grafana/grafana/latest/docs)
- [Knowledge Graph 문서](https://grafana.com/docs/grafana-cloud/knowledge-graph/)
- [Terraform 모범 사례](https://www.terraform.io/docs/cloud/guides/recommended-practices/index.html)
