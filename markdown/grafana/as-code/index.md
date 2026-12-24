<!-- 원문: https://grafana.com/docs/grafana/latest/as-code/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 코드형 워크플로로 Grafana 배포, 프로비저닝, 관리하기

폴더와 대시보드를 포함한 리소스와 설정을 코드형 워크플로로 관리합니다.

---

!!! note

    `gcx`를 찾고 있나요? 새로운 [AI 도구](../ai-tools/index.md) 섹션을 살펴보세요!

# 코드형 및 프로비저닝 개요

**프로비저닝과 코드형(as code)** 방식을 사용하면 관측 가능성 리소스에 코드 관리 모범 사례를 적용할 수 있습니다. Grafana 리소스를 코드로 표현하면 기존 코드형 인프라 워크플로에 통합하고 표준 개발 관행을 적용할 수 있습니다. Grafana UI에서 대시보드나 설정을 수동으로 구성하는 대신 다음을 수행할 수 있습니다.

- 코드로 리소스와 설정 작성: JSON 또는 지원되는 다른 형식으로 대시보드를 정의합니다.
- Grafana 구성을 GitHub에 동기화: Git과 GitHub 또는 다른 원격 소스를 사용하여 변경 사항을 추적하고, 협업하고, 업데이트를 롤백합니다.
- CI/CD로 자동화: Grafana를 개발 및 배포 파이프라인에 직접 통합합니다.
- 워크플로 표준화: Grafana 리소스 관리에 반복 가능하고 코드화된 프로세스를 사용하여 팀 전체의 일관성을 보장합니다.

!!! note

    기본 설정 프로비저닝은 [Grafana 프로비저닝하기](../administration/provisioning/index.md)를 참고하세요.

## 살펴보기

Grafana의 리소스에 대해 알아보고 사용 가능한 코드형 도구를 살펴보세요. 대부분은 서로 함께 사용할 수 있습니다.

- [Grafana의 리소스](resources/index.md): Grafana 플랫폼의 구성, 리소스의 정의, Grafana가 각 리소스를 관리하는 도구를 기록하는 방법을 이해합니다.
- [Git Sync](git-sync/index.md): 대시보드 파일을 GitHub 저장소에 저장하고 변경 사항을 Grafana 인스턴스와 동기화하여 Grafana에서 직접 버전 관리, 브랜치, 풀 리퀘스트를 사용할 수 있습니다.
- [온프레미스 파일 프로비저닝](provision-resources/index.md): 폴더와 대시보드 JSON 파일을 포함하여 로컬 파일 시스템에 저장된 리소스를 포함합니다.
- [Terraform](terraform/index.md): Grafana Terraform 프로바이더를 사용하여 대시보드, 알림 등을 관리합니다.
- [Ansible](ansible/index.md): Grafana Ansible 컬렉션을 사용하여 폴더와 클라우드 스택을 포함한 Grafana Cloud 리소스를 관리합니다.
- [Grafana Operator](grafana-operator/index.md): Kubernetes 사용자 지정 리소스를 통해 대시보드, 폴더, 데이터 소스를 관리합니다.
- [Foundation SDK](foundation-sdk/index.md): Go, TypeScript, Python, Java, PHP 같은 익숙한 프로그래밍 언어로 Grafana 대시보드와 리소스를 정의합니다. `gcx`와 함께 사용하여 프로그래밍 방식으로 생성한 리소스를 푸시할 수 있습니다.

### 도구 선택하기

다음 표를 사용하여 워크플로에 맞는 도구를 찾으세요. 도구를 조합할 수 있지만, 한 도구가 다른 도구의 변경 사항을 덮어쓰지 않도록 각 리소스에 단일 소유자를 지정하세요.

| 하려는 작업 | 사용할 도구 | 이유 |
| ---------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 하나의 설정에서 Grafana Cloud 스택과 여러 Grafana 제품의 리소스 관리 | [Terraform](terraform/index.md) | Grafana Terraform 프로바이더는 가장 많은 Grafana 리소스를 지원하며, `terraform plan`으로 변경 사항을 검토하고 CI/CD에서 적용하는 것과 같은 Terraform 워크플로에 적합합니다. |
| Grafana UI에서 대시보드를 편집하고 Git에 저장 | [Git Sync](git-sync/index.md) | Git Sync는 GitHub 저장소와 Grafana 간에 대시보드 파일을 동기화하며, Grafana에서 직접 버전 관리, 브랜치, 풀 리퀘스트를 사용할 수 있습니다. |
| Grafana를 실행하는 서버의 파일에서 대시보드와 폴더 로드 | [온프레미스 파일 프로비저닝](provision-resources/index.md) | Grafana가 로컬 파일 시스템에서 리소스를 읽으므로 외부 도구가 필요하지 않습니다. |
| Ansible 플레이북에서 Grafana Cloud 리소스 관리 | [Ansible](ansible/index.md) | Grafana Ansible 컬렉션은 나머지 Ansible 자동화와 함께 폴더와 클라우드 스택을 포함한 Grafana Cloud 리소스를 관리합니다. |
| Kubernetes에서 Grafana를 실행하고 리소스를 사용자 지정 리소스로 관리 | [Grafana Operator](grafana-operator/index.md) | Grafana Operator는 Grafana 인스턴스를 프로비저닝하고 운영하며, Kubernetes 사용자 지정 리소스를 통해 대시보드, 폴더, 데이터 소스를 관리합니다. |
| Terraform이 지원하는 모든 리소스를 Kubernetes 매니페스트로 정의 | [Grafana Crossplane 프로바이더](grafana-operator/index.md#grafana-crossplane-provider) | Crossplane 프로바이더는 Terraform 프로바이더에서 만들어졌으며 모든 리소스를 지원하므로 Argo CD 같은 도구를 기반으로 하는 GitOps 파이프라인에 적합합니다. |
| 코드에서 대시보드 생성 | [Foundation SDK](foundation-sdk/index.md) | Go, TypeScript, Python, Java, PHP로 대시보드를 정의하고 생성된 리소스를 `gcx`로 푸시합니다. |
| 명령줄이나 AI 에이전트로 리소스를 검사하고 가져오고 푸시 | [Grafana CLI](../ai-tools/grafana-cli/index.md) | `gcx`는 하나의 명령 집합으로 Grafana와 Grafana Cloud의 리소스를 관리하며 사람과 에이전트 모두에게 적합합니다. |

## 추가 코드형 도구

[`gcx`](../ai-tools/grafana-cli/index.md)는 Grafana와 Grafana Cloud 리소스를 프로비저닝하기 위한 Grafana 명령줄 도구입니다. 다른 [AI 도구](../ai-tools/index.md)로도 리소스를 프로비저닝할 수 있습니다.

- **Grafana Assistant:** Grafana UI에서 직접 일상 언어로 대시보드를 생성하고 업데이트합니다. [Grafana Assistant](../ai-tools/grafana-assistant/index.md)를 참고하세요.
- **MCP 서버:** Claude, Cursor, Copilot을 사용하는 VS Code 같은 외부 AI 클라이언트가 Model Context Protocol을 통해 대시보드, 폴더, 알림 및 기타 리소스를 관리할 수 있게 합니다. [MCP 서버](https://grafana.com/docs/grafana/latest/ai-tools/mcp/)를 참고하세요.

이러한 도구는 변경 사항을 탐색하고 초안을 작성하는 데 적합합니다. 변경 사항을 지속적으로 유지하려면 버전 관리되는 파일로 옮기고 `gcx` 또는 다른 코드형 도구로 적용하세요. AI 도구의 비교는 [AI 도구](../ai-tools/index.md#side-by-side-comparison)를 참고하세요.

[Grafonnet](https://github.com/grafana/grafonnet)은 Grafana 대시보드 JSON 정의를 프로그래밍 방식으로 생성하는 Jsonnet 라이브러리입니다. **Grafonnet은 Grafana에서 공식적으로 지원하지 않습니다. 대신 [Foundation SDK](foundation-sdk/index.md)를 사용**하여 대시보드를 코드로 생성하세요.

**Grizzly는 제거되었으며** 더 이상 배포, 개선, 지원되지 않습니다. 대신 [`gcx`](../ai-tools/grafana-cli/index.md)를 사용하세요.
