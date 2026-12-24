<!-- 원문: https://docs.docker.com/reference/cli/docker/dhi/customization/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker dhi customization

| 설명 | Docker Hardened Images 사용자 지정 관리 |
| - | - |
| **별칭** | `docker dhi c` `docker dhi custo` |

## 설명

Docker Hardened Images 사용자 지정을 나열, 생성, 편집, 삭제하는 명령입니다.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| `--org` |  | Docker Hub 조직(구성을 재정의) |

## 하위 명령

| 명령 | 설명 |
| - | - |
| [`docker dhi customization build`](build/index.md) | 사용자 지정 빌드 관리 |
| [`docker dhi customization create`](create.md) | YAML 파일에서 새 사용자 지정 생성 |
| [`docker dhi customization delete`](delete.md) | 하나 이상의 사용자 지정 삭제 |
| [`docker dhi customization edit`](edit.md) | YAML 파일로 기존 사용자 지정 편집 |
| [`docker dhi customization get`](get.md) | 특정 사용자 지정의 세부 정보 가져오기 |
| [`docker dhi customization list`](list.md) | 모든 사용자 지정 목록 표시 |
| [`docker dhi customization prepare`](prepare.md) | DHI 베이스 이미지 태그에서 새 사용자 지정 YAML 파일 준비 |
