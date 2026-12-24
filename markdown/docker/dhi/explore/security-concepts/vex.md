<!-- 원문: https://docs.docker.com/dhi/explore/security-concepts/vex/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 취약점 악용 가능성 교환(VEX)

## VEX란 무엇인가요?

VEX(Vulnerability Exploitability eXchange)는 소프트웨어 구성 요소 안에 있는 취약점의 악용 가능성 상태를 문서화하기 위한 명세입니다. VEX는 주로 CSAF(OASIS)와 CycloneDX VEX 같은 업계 표준을 통해 정의되며, 미국 사이버보안 및 인프라 보안국(CISA)이 도입을 장려하고 있습니다. VEX는 생산자가 제시한 상태 정보를 추가하여 CVE(Common Vulnerabilities and Exposures) 식별자를 보완하며, 출시된 상태의 제품에서 취약점이 악용 가능한지를 나타냅니다. 이는 특정 제품 구성에 영향을 주지 않는 취약점을 식별하여 조직이 조치 작업의 우선순위를 정하는 데 도움이 됩니다.

VEX가 취약점 수와 스캐너 선택에 미치는 영향은 [스캐너 통합](../scanner-integrations.md)을 참고하세요. VEX를 지원하는 방식으로 DHI를 스캔하려면 [Docker Hardened Images 스캔하기](../../how-to/scan.md)를 참고하세요.

## VEX 상태 레퍼런스

각 VEX 문에는 특정 CVE와 이미지에 대한 Docker의 악용 가능성 평가를 기록하는 `status` 필드가 포함되어 있습니다. OpenVEX는 네 가지 상태 값을 정의하며, DHI는 그중 세 가지를 사용합니다.

| 상태 | 의미 |
|---|---|
| `not_affected` | 이미지의 패키지에 대해 CVE가 보고되었지만, Docker가 출시된 상태에서는 악용할 수 없다고 평가함 |
| `under_investigation` | Docker가 CVE를 인지하고 있으며 이미지에 영향을 주는지 적극적으로 평가하고 있음 |
| `affected` | Docker가 이미지에서 CVE를 악용할 수 있음을 확인했으며 아직 수정을 사용할 수 없음 |
| `fixed` | 이 버전에서 취약점이 조치됨. DHI는 이 상태를 사용하지 않습니다(아래 참고). |

Docker Scout를 사용하여 모든 DHI의 VEX 문을 볼 수 있습니다. [Docker Hardened Images 스캔하기](../../how-to/scan.md)를 참고하세요. 이미지 다이제스트를 사용하여 숨겨진 CVE를 프로그래밍 방식으로 조회하려면 [다이제스트로 DHI의 숨겨진 CVE 조회하기](../../how-to/vex-api.md)를 참고하세요.

### `not_affected` 근거 코드

`not_affected` 문에는 취약점이 해당하지 않는 이유를 설명하는 기계 판독 가능한 `justification` 필드가 포함되어 있습니다.

| 근거 | 의미 |
|---|---|
| `component_not_present` | 취약한 구성 요소가 이 이미지에 없음. CVE가 이름으로 다른 패키지와 일치한 경우임 |
| `vulnerable_code_not_present` | 취약한 코드 경로가 이 빌드에 컴파일되지 않음 |
| `vulnerable_code_not_in_execute_path` | 취약한 코드가 패키지에 있지만 이 이미지의 런타임 구성에서 호출되지 않음 |
| `vulnerable_code_cannot_be_controlled_by_adversary` | 취약한 코드가 있지만 이 구성에서는 공격자가 트리거할 수 없음 |
| `inline_mitigations_already_exist` | Docker가 CVE를 해결하는 백포트나 패치를 적용함 |

### DHI가 `fixed`를 사용하지 않는 이유

DHI는 `fixed`를 사용하지 않습니다. VEX를 지원하는 스캐너가 `fixed`를 일관되게 처리하지 않을 수 있으므로, 버전 번호만으로는 수정이 드러나지 않는 업스트림 패치를 Docker가 백포트할 때는 대신 `inline_mitigations_already_exist` 근거와 함께 `not_affected`를 사용합니다.
