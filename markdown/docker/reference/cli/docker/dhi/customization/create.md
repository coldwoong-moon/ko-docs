<!-- 원문: https://docs.docker.com/reference/cli/docker/dhi/customization/create/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker dhi customization create

| 설명 | YAML 파일에서 새 사용자 지정 생성 |
| - | - |
| **사용법** | `docker dhi customization create <file>` |

## 설명

YAML 파일을 입력으로 사용해 새 Docker Hardened Images 사용자 지정을 만듭니다. 파일에는 'id' 필드를 제외한 전체 사용자 지정 구조가 포함되어야 합니다.

이미지 사용자 지정에는 'platforms' 아래에 플랫폼이 하나 이상 있어야 합니다.

플래그로 YAML 파일의 값을 재정의할 수 있습니다(자세한 내용은 --help 참고). --destination과 --tag-definition-id 플래그에는 셸 자동 완성을 사용할 수 있습니다. 셸 자동 완성을 설정하려면 'docker dhi completion --help'를 실행합니다.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| `-d, --destination` |  | 대상 저장소 재정의(예: myorg/dhi-golang) |
| `--json` |  | JSON 형식으로 출력 |
| `-n, --name` |  | YAML 파일의 사용자 지정 이름 재정의 |
| `-t, --tag-definition-id` |  | 태그 정의 ID 재정의(단일 대상 전용) |
