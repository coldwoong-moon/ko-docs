<!-- 원문: https://grafana.com/docs/grafana/latest/administration/enterprise-licensing/activate-aws-marketplace-license/transfer-ge-license/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# AWS Marketplace Grafana Enterprise 라이선스 이전하기

AWS Marketplace Grafana Enterprise 라이선스를 다른 Grafana Enterprise 인스턴스로 이전할 수 있습니다. 이전하려면 먼저 한 인스턴스에서 라이선스를 제거한 다음, 다른 인스턴스에 라이선스를 적용해야 합니다.

> Enterprise 라이선스를 제거하면 시스템이 모든 Grafana Enterprise 기능을 즉시 비활성화합니다.

Grafana Enterprise 인스턴스에서 Enterprise 라이선스를 제거하려면 다음 단계 중 하나를 수행합니다.

- Amazon ECS 또는 Amazon EKS를 사용하는 경우 컨테이너에서 `GF_ENTERPRISE_LICENSE_VALIDATION_TYPE` 환경 변수를 제거합니다.
- AWS 외부에 Grafana Enterprise를 배포한 경우 grafana.ini 설정 파일에서 license_validation_type 값 `aws`를 제거합니다.

시스템이 라이선스를 지우는 데 최대 한 시간이 걸릴 수 있습니다. 시스템이 라이선스를 지운 뒤에는 같은 라이선스를 다른 Grafana Enterprise 인스턴스에 적용할 수 있습니다.

시스템이 라이선스를 반환했는지 확인하려면 AWS License Manager에서 라이선스 세부 정보를 확인하세요.
