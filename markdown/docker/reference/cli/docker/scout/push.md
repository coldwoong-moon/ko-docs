<!-- 원문: https://docs.docker.com/reference/cli/docker/scout/push/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker scout push

| 설명 | 이미지 또는 이미지 인덱스를 Docker Scout에 푸시 |
| - | - |
| **사용법** | `docker scout push IMAGE` |

## 설명

`docker scout push` 명령을 사용하면 이미지나 분석 결과를 Docker Scout에 푸시할 수 있습니다.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| `--author` |  | 이미지 작성자의 이름 |
| `--dry-run` |  | 이미지를 푸시하지 않고 처리만 수행 |
| `--org` |  | 이미지를 푸시할 Docker 조직의 네임스페이스 |
| `-o, --output` |  | 보고서를 파일에 쓰기 |
| `--platform` |  | 푸시할 이미지의 플랫폼 |
| `--sbom` |  | SBOM 생성 및 업로드 |
| `--secrets` |  | 이미지에서 시크릿 스캔 |
| `--timestamp` |  | 이미지 또는 태그 생성 타임스탬프 |

## 예제

### Docker Scout에 이미지 푸시하기

```console
$ docker scout push --org my-org registry.example.com/repo:tag
```
