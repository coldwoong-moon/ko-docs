<!-- 원문: https://docs.docker.com/reference/cli/docker/dhi/mirror/start/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker dhi mirror start

| 설명 | Docker Hardened Images 미러링 시작 |
| - | - |
| **사용법** | `docker dhi mirror start` |

## 설명

하나 이상의 Docker Hardened Images를 조직의 레지스트리에 미러링하기 시작합니다.

저장소 매핑은 인수로 지정합니다. 다음 형식이 지원됩니다.

source                  소스 저장소만 지정합니다. 대상은 다음 형식으로 자동 생성됩니다.
<org>/dhi-<source-name>
source,destination      소스와 대상을 지정합니다. 생략된 대상 네임스페이스는 구성에서 채웁니다.
ns/source,ns/dest       정규화된 전체 이름의 소스와 대상을 지정합니다.

소스 네임스페이스를 지정하지 않으면 기본값은 "dhi"입니다. 대상 네임스페이스의 기본값은 구성된 조직(--org 또는 구성)입니다.

참고: 저장소를 미러링해도 모든 조직 구성원에게 자동으로 접근 권한이 부여되지는 않습니다. 대상 저장소에 접근 권한이 없는 구성원에게는 적절한 팀 저장소 권한이 필요하며, 이 권한은 Docker Hub에서 설정할 수 있습니다.

예:
docker dhi mirror start --org myorg dhi/golang,myorg/dhi-golang dhi/node,myorg/dhi-node
docker dhi mirror start --org myorg golang,dhi-golang node,dhi-node
docker dhi mirror start --org myorg golang node

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| `-d, --dependencies` |  | 기존 의존성을 모두 미러링 |
| `--json` |  | JSON 형식으로 출력 |
