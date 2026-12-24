<!-- 원문: https://docs.docker.com/reference/cli/docker/scout/policy/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker scout policy

| 설명 | 이미지에 대해 로컬 Rego 정책을 평가하고 결과 표시(실험적) |
| - | - |
| **사용법** | `docker scout policy [IMAGE \| REPO]` |

**실험적**

**이 명령은 실험적입니다.**

실험적 기능은 테스트와 피드백을 위한 것으로, 기능이나 설계가 릴리스 간에 예고 없이 변경되거나 향후 릴리스에서 완전히 제거될 수 있습니다.

## 설명

`docker scout policy` 명령은 이미지에 대해 정책을 평가합니다. 이미지 분석 결과는 Docker Scout에 업로드되며, 그곳에서 정책이 평가됩니다.

정책 평가 결과를 확인할 수 있을 때까지 몇 분 정도 걸릴 수 있습니다.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| `-e, --exit-code` |  | 정책을 충족하지 못하면 종료 코드 '2', 그렇지 않으면 '0' 반환 |
| `--only-policy` |  | 평가할 정책의 쉼표 구분 목록 |
| `--org` |  | Docker 조직의 네임스페이스 |
| `-o, --output` |  | 보고서를 파일에 쓰기 |
| `--platform` |  | 정책을 평가할 이미지의 플랫폼 |
| `--policy-bundle` |  | 평가할 정책 번들의 OCI 참조(반복 가능) |
| `--policy-config` |  | 정책 활성화와 입력을 구성하는 JSON 파일의 경로 또는 http(s) URL |
| `--policy-dir` |  | 로컬 .rego 정책 파일이 있는 디렉터리의 경로(반복 가능) |
| `--policy-file` |  | .rego 정책 파일의 경로 또는 http(s) URL(반복 가능) |
| `--result-file` |  | 평가한 각 정책의 전체 Rego 평가 결과(통과 여부, 위반, 쿼리 바인딩, OPA 메트릭)를 JSON 파일에 쓰기(로컬 --policy-file 정책을 반복해서 다듬을 때 유용) |

## 예제

### 이미지에 대해 정책을 평가하고 결과 표시하기

```console
$ docker scout policy dockerscoutpolicy/customers-api-service:0.0.1
```

### 특정 조직의 이미지에 대해 정책 평가하기

```console
$ docker scout policy dockerscoutpolicy/customers-api-service:0.0.1 --org dockerscoutpolicy
```

### 특정 플랫폼의 이미지에 대해 정책 평가하기

```console
$ docker scout policy dockerscoutpolicy/customers-api-service:0.0.1 --platform linux/amd64
```

### 특정 환경에서 저장소의 정책 결과 비교하기

```console
$ docker scout policy dockerscoutpolicy/customers-api-service --to-env production
```

## 하위 명령

| 명령 | 설명 |
| - | - |
| [`docker scout policy publish`](publish.md) | 로컬 Rego 정책을 OCI 번들로 패키징하고 레지스트리에 푸시(실험적) |
