<!-- 원문: https://docs.docker.com/reference/cli/docker/scout/config/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker scout config

| 설명 | Docker Scout 구성 관리 |
| - | - |
| **사용법** | `docker scout config [KEY] [VALUE]` |

## 설명

`docker scout config`를 사용하면 Docker Scout 구성을 나열하고, 가져오고, 설정할 수 있습니다.

사용 가능한 구성 키는 다음과 같습니다.

- `organization`: 기본으로 사용할 Docker 조직의 네임스페이스.

## 예제

### 기존 구성 나열하기

```console
$ docker scout config
organization=my-org-namespace
```

### 구성 값 출력하기

```console
$ docker scout config organization
my-org-namespace
```

### 구성 값 설정하기

```console
$ docker scout config organization my-org-namespace
    ✓ Successfully set organization to my-org-namespace
```
