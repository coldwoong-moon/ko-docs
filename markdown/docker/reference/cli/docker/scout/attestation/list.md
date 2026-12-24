<!-- 원문: https://docs.docker.com/reference/cli/docker/scout/attestation/list/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker scout attestation list

| 설명 | 이미지의 증명 목록 표시 |
| - | - |
| **사용법** | `docker scout attestation list OPTIONS IMAGE` |
| **별칭** | `docker scout attest list` |

**실험적**

**이 명령은 실험적입니다.**

실험적 기능은 테스트와 피드백을 위한 것으로, 기능이나 설계가 릴리스 간에 예고 없이 변경되거나 향후 릴리스에서 완전히 제거될 수 있습니다.

## 설명

docker scout attestation list 명령은 이미지의 증명을 나열합니다.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| `--format` | `list` | 출력 형식:<br>- list: 이미지의 증명 목록<br>- json: 증명 목록의 json 표현(기본값 "json") |
| `--org` |  | Docker 조직의 네임스페이스 |
| `-o, --output` |  | 보고서를 파일에 쓰기 |
| `--platform` |  | 분석할 이미지의 플랫폼 |
| `--predicate-type` |  | 증명의 predicate-type |
| `--ref` |  | 제공된 tarball에 참조가 여러 개 있을 때 사용할 참조.<br>archive에만 사용할 수 있음 |
