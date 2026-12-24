<!-- 원문: https://docs.docker.com/reference/cli/docker/scout/policy/publish/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker scout policy publish

| 설명 | 로컬 Rego 정책을 OCI 번들로 패키징하고 레지스트리에 푸시(실험적) |
| - | - |
| **사용법** | `docker scout policy publish [OPTIONS] REFERENCE` |

**실험적**

**이 명령은 실험적입니다.**

실험적 기능은 테스트와 피드백을 위한 것으로, 기능이나 설계가 릴리스 간에 예고 없이 변경되거나 향후 릴리스에서 완전히 제거될 수 있습니다.

## 설명

docker scout policy publish 명령은 Rego 정책을 OCI 정책 번들로 패키징하고 레지스트리에 푸시합니다. 이렇게 게시한 번들은 docker scout policy --policy-bundle REFERENCE로 평가할 수 있습니다.

--policy-file이나 --policy-dir을 지정하지 않으면 내장된 기본 정책 집합이 게시됩니다. 인증에는 기존 레지스트리 자격 증명을 사용합니다(먼저 "docker login"을 실행하세요).

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| `--policy-dir` |  | 포함할 로컬 .rego 정책 파일이 있는 디렉터리의 경로(반복 가능) |
| `--policy-file` |  | 포함할 .rego 정책 파일의 경로 또는 http(s) URL(반복 가능) |

## 예제

내장된 기본 정책을 게시합니다.
$ docker scout policy publish registry.example.com/policies:latest[0m

로컬 정책 디렉터리를 게시합니다.
$ docker scout policy publish --policy-dir ./rego registry.example.com/policies:latest[0m

특정 정책 파일을 게시합니다.
$ docker scout policy publish --policy-file fixable.rego --policy-file licenses.rego registry.example.com/policies:latest[0m
