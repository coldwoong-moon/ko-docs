<!-- 원문: https://grafana.com/docs/grafana/latest/as-code/ansible/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Grafana Ansible 컬렉션

[Grafana Ansible 컬렉션](https://docs.ansible.com/ansible/latest/collections/grafana/grafana/)은 Grafana Cloud를 위한 설정 관리 리소스를 제공합니다. 다음을 관리하는 데 사용할 수 있습니다.

- Grafana Cloud 스택
- 대시보드
- 데이터 소스
- 폴더
- 알림 연락 지점
- 알림 정책
- API 키

필요한 리소스를 아직 Grafana Ansible 컬렉션에서 사용할 수 없는 경우, [Ansible 내장 URI 모듈](https://docs.ansible.com/ansible/latest/collections/ansible/builtin/uri_module.html)로 [HTTP API](../../developer-resources/api-reference/http-api/index.md)를 호출하는 Ansible 플레이북을 작성하여 Grafana Cloud에서 프로그래밍 방식으로 관리할 수 있습니다. 이 방법으로 Grafana Cloud 포털의 리소스와 스택 안의 리소스를 모두 관리할 수 있습니다.

## 더 알아보기

[Ansible](https://www.ansible.com/)을 사용하여 Grafana Cloud 스택을 생성하고 데이터 소스와 대시보드를 추가하는 방법은 [Ansible로 Grafana Cloud 스택 생성 및 관리하기](ansible-cloud-stack/index.md)를 참고하세요.

코드형 인프라로 Grafana를 관리하는 방법을 더 알아보려면 다음을 참고하세요.

- [Grafana Ansible 컬렉션 문서](https://docs.ansible.com/ansible/latest/collections/grafana/grafana/)
- [Ansible 플레이북 모범 사례](https://docs.ansible.com/ansible/latest/user_guide/playbooks_best_practices.html)
- [Grafana API 문서](../../developer-resources/api-reference/http-api/index.md)
- [Grafana Cloud API 문서](https://grafana.com/docs/grafana-cloud/developer-resources/api-reference/)
- [Terraform을 사용하는 코드형 인프라](../terraform/index.md)

## Grafana Agent(사용 중단)

{{< docs/shared lookup="agent-deprecation.md" source="alloy" version="next" >}}

Ansible 컬렉션에는 현재 사용 중단된 [Grafana Agent 역할](https://github.com/grafana/grafana-ansible-collection/tree/main/roles/grafana_agent)도 포함되어 있습니다.
