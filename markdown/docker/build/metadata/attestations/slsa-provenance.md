<!-- 원문: https://docs.docker.com/build/metadata/attestations/slsa-provenance/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 출처 증명

출처 증명에는 다음과 같은 세부 정보를 비롯해 빌드 과정에 대한 사실이 포함됩니다.

- 빌드 타임스탬프
- 빌드 매개변수와 환경
- 버전 관리 메타데이터
- 소스 코드 세부 정보
- 빌드 중에 사용된 재료(파일, 스크립트)

출처 증명은 기본적으로 [SLSA 출처 증명 스키마 버전 1](https://slsa.dev/spec/v1.1/provenance#schema)을 사용합니다. 이전 v0.2 스키마가 필요한 도구를 위해 요청하려면 [`version` 매개변수](#version)를 사용하세요.

BuildKit이 이런 출처 증명 속성을 채우는 방식에 대한 자세한 내용은 [SLSA 정의](slsa-definitions.md)를 참고하세요.

## 출처 증명 만들기

출처 증명을 만들려면 `docker buildx build` 명령에 `--attest type=provenance` 옵션을 전달합니다.

```console
$ docker buildx build --tag <namespace>/<image>:<version> \
    --attest type=provenance,mode=[min,max],version=[v0.2,v1] .
```

또는 `--attest type=provenance` 대신 단축 `--provenance=true` 옵션을 사용할 수 있습니다. 단축 옵션으로 `mode`나 `version` 매개변수를 지정하려면 `--provenance=mode=max,version=v1`을 사용합니다.

GitHub Actions로 출처 증명을 추가하는 예는 [GitHub Actions로 증명 추가하기](../../ci/github-actions/attestations.md)를 참고하세요.

## 모드

`mode` 매개변수를 사용해 출처 증명에 포함할 세부 정보의 수준을 정의할 수 있습니다. 지원하는 값은 `mode=min`(기본값)과 `mode=max`입니다.

### Min 모드

`min` 모드에서 출처 증명에는 다음과 같은 최소한의 정보가 포함됩니다.

- 빌드 타임스탬프
- 사용한 프런트엔드
- 빌드 재료
- 소스 저장소와 리비전
- 빌드 플랫폼
- 재현성

빌드 인수의 값, 시크릿의 식별 정보, 풍부한 레이어 메타데이터는 `mode=min`에 포함되지 않습니다. `min` 수준의 출처 증명은 빌드 환경의 어떤 부분의 정보도 유출하지 않으므로 모든 빌드에 안전하게 사용할 수 있습니다.

다음 JSON 예는 `FROM alpine:latest`에 대해 `mode=min`과 SLSA v1을 사용해 만든 출처 증명에 포함되는 정보를 보여 줍니다.

```json
{
  "_type": "https://in-toto.io/Statement/v1",
  "predicateType": "https://slsa.dev/provenance/v1",
  "subject": [
    {
      "name": "pkg:docker/<registry>/<image>@<tag/digest>?platform=<platform>",
      "digest": {
        "sha256": "e8275b2b76280af67e26f068e5d585eb905f8dfd2f1918b3229db98133cb4862"
      }
    }
  ],
  "predicate": {
    "buildDefinition": {
      "buildType": "https://github.com/moby/buildkit/blob/master/docs/attestations/slsa-definitions.md",
      "externalParameters": {
        "configSource": {
          "path": "Dockerfile"
        },
        "request": {
          "frontend": "dockerfile.v0",
          "args": {},
          "locals": [
            {
              "name": "context"
            },
            {
              "name": "dockerfile"
            }
          ]
        }
      },
      "internalParameters": {
        "builderPlatform": "linux/amd64"
      },
      "resolvedDependencies": [
        {
          "uri": "pkg:docker/alpine@latest?platform=linux%2Famd64",
          "digest": {
            "sha256": "8914eb54f968791faf6a8638949e480fef81e697984fba772b3976835194c6d4"
          }
        }
      ]
    },
    "runDetails": {
      "builder": {
        "id": ""
      },
      "metadata": {
        "invocationId": "yirbp1aosi1vqjmi3z6bc75nb",
        "startedOn": "2022-12-08T11:48:59.466513707Z",
        "finishedOn": "2022-12-08T11:49:01.256820297Z",
        "buildkit_reproducible": false,
        "buildkit_completeness": {
          "request": false,
          "resolvedDependencies": false
        },
        "buildkit_metadata": {}
      }
    }
  }
}
```

### Max 모드

`max` 모드에는 `min` 모드에 포함된 모든 정보와 함께 다음이 포함됩니다.

- 빌드의 LLB 정의. 이미지를 만들기 위해 수행한 정확한 단계를 보여 줍니다.
- 파일의 전체 base64 인코딩 버전을 포함한 Dockerfile에 대한 정보
- 빌드 단계와 이미지 레이어 간의 관계를 설명하는 소스 맵

`mode=max`에는 분석에 필요한 훨씬 더 자세한 정보가 들어 있으므로 가능하면 이를 사용하는 것이 좋습니다.

!!! warning "Warning"

    `mode=max`는 [빌드 인수](https://docs.docker.com/reference/cli/docker/buildx/build/#build-arg)의 값을 노출한다는 점에 유의하세요.

    빌드 인수를 잘못 사용해 자격 증명, 인증 토큰, 그 밖의 시크릿을 전달하고 있다면, 대신 [시크릿 마운트](https://docs.docker.com/reference/cli/docker/buildx/build/#secret)를 사용해 시크릿을 전달하도록 빌드를 리팩터링해야 합니다. 시크릿 마운트는 빌드 밖으로 유출되지 않으며 출처 증명에 절대 포함되지 않습니다.

## 버전

`version` 매개변수를 사용하면 사용할 SLSA 출처 증명 스키마 버전을 지정할 수 있습니다. 지원하는 값은 `version=v1`(기본값)과 `version=v0.2`입니다.

이전 SLSA v0.2 형식을 생성하려면 다음과 같이 합니다.

```console
$ docker buildx build --tag <namespace>/<image>:<version> \
    --attest type=provenance,mode=max,version=v0.2 .
```

SLSA 출처 증명 v1에 대한 자세한 내용은 [SLSA 명세](https://slsa.dev/spec/v1.1/provenance)를 참고하세요. SLSA v0.2와 v1 출처 증명의 차이를 보려면 [SLSA 정의](slsa-definitions.md)를 참고하세요.

## 자원 사용량 수집하기

빌드 성능을 조사할 때 자원 사용량 샘플을 포함하려면 `mode=max`와 함께 `capture-usage=true`를 설정합니다.

```console
$ docker buildx build --tag <namespace>/<image>:<version> \
    --attest type=provenance,mode=max,capture-usage=true --push .
```

BuildKit은 CPU, 메모리, I/O, 지원되는 네트워크 사용량의 샘플을 기록합니다. 단계 샘플에는 cgroup v2가 있는 Linux가 필요합니다. 압력(pressure) 메트릭에는 `CONFIG_PSI`가 활성화된 커널이 필요하며, 커널이나 cgroup 컨트롤러가 제공하지 않으면 개별 필드가 없을 수 있습니다.

단계 샘플은 빌드 정의 안의 `resourceUsage`에 나타납니다. SLSA v1에서 시스템 샘플은 `runDetails.metadata.buildkit_metadata.sysUsage`에 나타납니다. 빌드 이력 기록은 사용량을 자동으로 수집합니다. 이 옵션은 내보내는 출처 증명에 포함할지를 제어합니다.

## 출처 증명 검사하기

`image` 익스포터를 통해 내보낸 출처 증명을 살펴보려면 [`imagetools inspect`](https://docs.docker.com/reference/cli/docker/buildx/imagetools/inspect/)를 사용할 수 있습니다.

`--format` 옵션을 사용해 출력의 템플릿을 지정할 수 있습니다. 모든 출처 증명 관련 데이터는 `.Provenance` 속성 아래에 있습니다. 예를 들어 출처 증명의 원시 내용을 SLSA 형식으로 가져오려면 다음과 같이 합니다.

```console
$ docker buildx imagetools inspect <namespace>/<image>:<version> \
    --format "{{ json .Provenance.SLSA }}"
{
  "buildDefinition": {
    "buildType": "https://github.com/moby/buildkit/blob/master/docs/attestations/slsa-definitions.md",
    ...
  },
  ...
}
```

Go 템플릿의 전체 기능을 사용해 더 복잡한 표현식을 구성할 수도 있습니다. 예를 들어 `mode=max`로 생성한 SLSA v1 출처 증명에서 이미지를 빌드하는 데 사용한 Dockerfile의 전체 소스 코드를 추출할 수 있습니다.

```console
$ docker buildx imagetools inspect <namespace>/<image>:<version> \
    --format '{{ range .Provenance.SLSA.runDetails.metadata.buildkit_metadata.source.infos }}{{ if eq .filename "Dockerfile" }}{{ .data }}{{ end }}{{ end }}' | base64 -d
FROM alpine:latest
```

## 출처 증명 예

다음 예는 `FROM alpine:latest`에 대해 `mode=max`와 SLSA v1을 사용한 출처 증명의 JSON 표현이 어떤 모습인지 보여 줍니다.

```json
{
  "_type": "https://in-toto.io/Statement/v1",
  "predicateType": "https://slsa.dev/provenance/v1",
  "subject": [
    {
      "name": "pkg:docker/<registry>/<image>@<tag/digest>?platform=<platform>",
      "digest": {
        "sha256": "e8275b2b76280af67e26f068e5d585eb905f8dfd2f1918b3229db98133cb4862"
      }
    }
  ],
  "predicate": {
    "buildDefinition": {
      "buildType": "https://github.com/moby/buildkit/blob/master/docs/attestations/slsa-definitions.md",
      "externalParameters": {
        "configSource": {
          "path": "Dockerfile"
        },
        "request": {
          "frontend": "dockerfile.v0",
          "args": {},
          "locals": [
            {
              "name": "context"
            },
            {
              "name": "dockerfile"
            }
          ]
        }
      },
      "internalParameters": {
        "builderPlatform": "linux/amd64",
        "buildConfig": {
          "llbDefinition": [
            {
              "id": "step0"
            },
            {
              "id": "step1",
              "inputs": [
                "step0:0"
              ]
            }
          ]
        }
      },
      "resolvedDependencies": [
        {
          "uri": "pkg:docker/alpine@latest?platform=linux%2Famd64",
          "digest": {
            "sha256": "8914eb54f968791faf6a8638949e480fef81e697984fba772b3976835194c6d4"
          }
        }
      ]
    },
    "runDetails": {
      "builder": {
        "id": ""
      },
      "metadata": {
        "invocationId": "46ue2x93k3xj5l463dektwldw",
        "startedOn": "2022-12-08T11:50:54.953375437Z",
        "finishedOn": "2022-12-08T11:50:55.447841328Z",
        "buildkit_reproducible": false,
        "buildkit_completeness": {
          "request": true,
          "resolvedDependencies": false
        },
        "buildkit_metadata": {
          "source": {
            "infos": [
              {
                "filename": "Dockerfile",
                "data": "RlJPTSBhbHBpbmU6bGF0ZXN0Cg=="
              }
            ]
          },
          "layers": {
            "step0:0": [
              [
                {
                  "mediaType": "application/vnd.oci.image.layer.v1.tar+gzip",
                  "digest": "sha256:c158987b05517b6f2c5913f3acef1f2182a32345a304fe357e3ace5fadcad715",
                  "size": 3370706
                }
              ]
            ]
          }
        }
      }
    }
  }
}
```
