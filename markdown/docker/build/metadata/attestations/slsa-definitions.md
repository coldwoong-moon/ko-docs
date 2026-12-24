<!-- 원문: https://docs.docker.com/build/metadata/attestations/slsa-definitions/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# SLSA 정의

BuildKit은 실행하는 빌드에 대해 [SLSA 출처 증명 만들기](slsa-provenance.md)를 지원합니다.

BuildKit이 생성하는 출처 증명 형식은 SLSA 출처 증명 형식([v0.2](https://slsa.dev/spec/v0.2/provenance)와 [v1](https://slsa.dev/spec/v1.1/provenance) 모두 지원)으로 정의됩니다.

이 페이지에서는 BuildKit이 각 필드를 채우는 방식과, `mode=min` 및 `mode=max` 증명을 생성할 때 해당 필드가 포함되는지 여부를 설명합니다.

## SLSA v1

### `buildDefinition.buildType`

* 참조: <https://slsa.dev/spec/v1.1/provenance#buildType>
* `mode=min`과 `mode=max`에 포함됩니다.

`buildDefinition.buildType` 필드는 `https://github.com/moby/buildkit/blob/master/docs/attestations/slsa-definitions.md`로 설정되며, 출처 증명 콘텐츠의 구조를 판단하는 데 사용할 수 있습니다.

```json
    "buildDefinition": {
      "buildType": "https://github.com/moby/buildkit/blob/master/docs/attestations/slsa-definitions.md",
      ...
    }
```

### `buildDefinition.externalParameters.configSource`

* 참조: <https://slsa.dev/spec/v1.1/provenance#externalParameters>
* `mode=min`과 `mode=max`에 포함됩니다.

빌드를 초기화한 구성을 설명합니다.

```json
    "buildDefinition": {
      "externalParameters": {
        "configSource": {
          "uri": "https://github.com/moby/buildkit.git#refs/tags/v0.11.0",
          "digest": {
            "sha1": "4b220de5058abfd01ff619c9d2ff6b09a049bea0"
          },
          "path": "Dockerfile"
        },
        ...
      },
    }
```

Git이나 HTTP URL 같은 원격 컨텍스트에서 초기화된 빌드의 경우, 이 객체는 `uri`와 `digest` 필드에 컨텍스트 URL과 불변 다이제스트를 정의합니다. Dockerfile 같은 로컬 프런트엔드를 사용하는 빌드의 경우, `path` 필드는 빌드를 초기화한 프런트엔드 파일의 경로(`filename` 프런트엔드 옵션)를 정의합니다.

### `buildDefinition.externalParameters.request`

* 참조: <https://slsa.dev/spec/v1.1/provenance#externalParameters>
* `mode=min`에 부분적으로 포함됩니다.

빌드에 전달된 빌드 입력을 설명합니다.

```json
    "buildDefinition": {
      "externalParameters": {
        "request": {
          "frontend": "gateway.v0",
          "args": {
            "build-arg:BUILDKIT_CONTEXT_KEEP_GIT_DIR": "1",
            "label:FOO": "bar",
            "source": "docker/dockerfile-upstream:master",
            "target": "release"
          },
          "secrets": [
            {
              "id": "GIT_AUTH_HEADER",
              "optional": true
            },
            ...
          ],
          "ssh": [],
          "locals": []
        },
        ...
      },
    }
```

다음 필드는 `mode=min`과 `mode=max` 모두에 포함됩니다.

- `locals`는 빌드 컨텍스트와 프런트엔드 파일을 포함해 빌드에 사용된 로컬 소스를 나열합니다.
- `frontend`는 빌드에 사용된 BuildKit 프런트엔드의 유형을 정의합니다. 현재는 `dockerfile.v0` 또는 `gateway.v0`일 수 있습니다.
- `args`는 BuildKit 프런트엔드에 전달된 빌드 인수를 정의합니다.

    `args` 객체 안의 키는 BuildKit이 받는 그대로의 옵션을 반영합니다. 예를 들어 빌드 인수와 레이블에는 `build-arg`와 `label` 접두사가 사용되고, `target` 키는 빌드된 대상 스테이지를 정의합니다. `source` 키는 Gateway 프런트엔드를 사용하는 경우 그 소스 이미지를 정의합니다.

다음 필드는 `mode=max`에만 포함됩니다.

- `secrets`는 빌드 중에 사용된 시크릿을 정의합니다. 실제 시크릿 값은 포함되지 않는다는 점에 유의하세요.
- `ssh`는 빌드 중에 사용된 ssh 포워딩을 정의합니다.

### `buildDefinition.internalParameters.buildConfig`

* 참조: <https://slsa.dev/spec/v1.1/provenance#internalParameters>
* `mode=max`에만 포함됩니다.

빌드 중에 수행된 빌드 단계를 정의합니다.

BuildKit은 내부적으로 LLB 정의를 사용해 빌드 단계를 실행합니다. 빌드 단계의 LLB 정의는 `buildDefinition.internalParameters.buildConfig.llbDefinition` 필드에 정의됩니다.

각 LLB 단계는 [LLB ProtoBuf API](https://github.com/moby/buildkit/blob/v0.10.0/solver/pb/ops.proto)의 JSON 정의입니다. LLB 그래프에서 정점의 의존성은 각 단계의 `inputs` 필드에서 찾을 수 있습니다.

```json
    "buildDefinition": {
      "internalParameters": {
        "buildConfig": {
          "llbDefinition": [
            {
              "id": "step0",
              "op": {
                "Op": {
                  "exec": {
                    "meta": {
                      "args": [
                        "/bin/sh",
                        "-c",
                        "go build ."
                      ],
                      "env": [
                        "PATH=/go/bin:/usr/local/go/bin:/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin",
                        "GOPATH=/go",
                        "GOFLAGS=-mod=vendor",
                      ],
                      "cwd": "/src",
                    },
                    "mounts": [...]
                  }
                },
                "platform": {...},
              },
              "inputs": [
                "step8:0",
                "step2:0",
              ]
            },
            ...
          ]
        },
      }
    }
```

### `buildDefinition.internalParameters.builderPlatform`

* 참조: <https://slsa.dev/spec/v1.1/provenance#internalParameters>
* `mode=min`과 `mode=max`에 포함됩니다.

```json
    "buildDefinition": {
      "internalParameters": {
        "builderPlatform": "linux/amd64"
        ...
      },
    }
```

BuildKit은 빌드 머신의 `builderPlatform`을 설정합니다. 이는 반드시 빌드 결과의 플랫폼은 아니며, 빌드 결과의 플랫폼은 `targetPlatform`에 별도로 기록됩니다.

### `buildDefinition.internalParameters.targetPlatform`

* 참조: <https://slsa.dev/spec/v1.1/provenance#internalParameters>
* `mode=min`과 `mode=max`에 포함됩니다.

`targetPlatform`은 `linux/arm64`처럼 이 빌드 결과와 연결된 플랫폼입니다. 요청에서 플랫폼을 지정하지 않아도 설정됩니다. 다중 플랫폼 빌드의 경우 각 결과의 출처 증명에는 자체 대상 플랫폼이 들어 있습니다. 바이너리 아티팩트의 경우 이 값은 선언된 결과 플랫폼을 설명합니다. BuildKit은 아키텍처를 판단하기 위해 출력 바이너리를 검사하지 않습니다.

### `buildDefinition.resolvedDependencies`

* 참조: <https://slsa.dev/spec/v1.1/provenance#resolvedDependencies>
* `mode=min`과 `mode=max`에 포함됩니다.

빌드의 일부였던 모든 외부 아티팩트를 정의합니다. 값은 아티팩트의 유형에 따라 다릅니다.

- 이미지의 소스 코드가 들어 있는 Git 저장소의 URL
- 원격 tarball에서 빌드하거나 Dockerfile의 `ADD` 명령을 사용해 포함한 경우 HTTP URL
- 빌드 중에 사용된 모든 Docker 이미지

Docker 이미지의 URL은 [Package URL](https://github.com/package-url/purl-spec) 형식입니다.

모든 빌드 재료에는 아티팩트의 불변 체크섬이 포함됩니다. 변경 가능한 태그에서 빌드하는 경우, 다이제스트 정보를 사용해 빌드를 실행했을 때와 비교해 아티팩트가 업데이트되었는지 판단할 수 있습니다.

```json
    "buildDefinition": {
      "resolvedDependencies": [
        {
          "uri": "pkg:docker/alpine@3.17?platform=linux%2Famd64",
          "digest": {
            "sha256": "8914eb54f968791faf6a8638949e480fef81e697984fba772b3976835194c6d4"
          }
        },
        {
          "uri": "https://github.com/moby/buildkit.git#refs/tags/v0.11.0",
          "digest": {
            "sha1": "4b220de5058abfd01ff619c9d2ff6b09a049bea0"
          }
        },
        ...
      ],
      ...
    }
```

### `runDetails.builder.id`

* 참조: <https://slsa.dev/spec/v1.1/provenance#builder.id>
* `mode=min`과 `mode=max`에 포함됩니다.

이 필드는 사용할 수 있는 경우 빌드의 URL로 설정됩니다.

```json
    "runDetails": {
      "builder": {
        "id": "https://github.com/docker/buildx/actions/runs/3709599520"
        ...
      },
      ...
    }
```

!!! note "Note"

    이 값은 `builder-id` 증명 매개변수를 사용해 설정할 수 있습니다.

### `runDetails.metadata.invocationID`

* 참조: <https://slsa.dev/spec/v1.1/provenance#invocationId>
* `mode=min`과 `mode=max`에 포함됩니다.

빌드 호출의 고유 식별자입니다. 단일 빌드 요청으로 다중 플랫폼 이미지를 빌드하는 경우, 이미지의 모든 플랫폼 버전이 이 값을 공유합니다.

```json
    "runDetails": {
      "metadata": {
        "invocationID": "rpv7a389uzil5lqmrgwhijwjz",
        ...
      },
      ...
    }
```

### `runDetails.metadata.startedOn`

* 참조: <https://slsa.dev/spec/v1.1/provenance#startedOn>
* `mode=min`과 `mode=max`에 포함됩니다.

빌드가 시작된 타임스탬프입니다.

```json
    "runDetails": {
      "metadata": {
        "startedOn": "2021-11-17T15:00:00Z",
        ...
      },
      ...
    }
```

### `runDetails.metadata.finishedOn`

* 참조: <https://slsa.dev/spec/v1.1/provenance#finishedOn>
* `mode=min`과 `mode=max`에 포함됩니다.

빌드가 완료된 타임스탬프입니다.

```json
    "runDetails": {
      "metadata": {
        "finishedOn": "2021-11-17T15:01:00Z",
        ...
      },
    }
```

### `runDetails.metadata.buildkit_metadata`

* 참조: <https://slsa.dev/spec/v1.1/provenance#extension-fields>
* `mode=min`에 부분적으로 포함됩니다.

이 확장 필드는 SLSA 출처 증명 사양에 속하지 않는 BuildKit 전용 추가 메타데이터를 정의합니다.

```json
    "runDetails": {
      "metadata": {
        "buildkit_metadata": {
          "source": {...},
          "layers": {...},
          "vcs": {...},
        },
        ...
      },
    }
```

#### `source`

`mode=max`에만 포함됩니다.

`buildDefinition.internalParameters.buildConfig.llbDefinition` 필드에 정의된 LLB 빌드 단계와 원본 소스 코드(예: Dockerfile 명령) 사이의 소스 매핑을 정의합니다. `source.locations` 필드에는 LLB 단계에서 실행된 모든 Dockerfile 명령의 범위가 들어 있습니다. `source.infos` 배열에는 소스 코드 자체가 들어 있습니다. 이 매핑은 BuildKit 프런트엔드가 LLB 정의를 만들 때 제공한 경우에 존재합니다.

#### `layers`

`mode=max`에만 포함됩니다.

`buildDefinition.internalParameters.buildConfig.llbDefinition`에 정의된 LLB 빌드 단계 마운트와 이에 해당하는 레이어의 OCI 디스크립터 사이의 레이어 매핑을 정의합니다. 이 매핑은 레이어 데이터를 사용할 수 있었던 경우에 존재하며, 일반적으로 증명이 이미지에 대한 것이거나 빌드 단계가 빌드의 일부로 이미지 데이터를 풀한 경우입니다.

#### `vcs`

`mode=min`과 `mode=max`에 포함됩니다.

빌드에 사용된 버전 관리 시스템의 선택적 메타데이터를 정의합니다. 빌드가 Git 저장소의 원격 컨텍스트를 사용하면 BuildKit은 버전 관리 시스템의 세부 정보를 자동으로 추출해 `buildDefinition.externalParameters.configSource` 필드에 표시합니다. 그러나 빌드가 로컬 디렉터리의 소스를 사용하면 그 디렉터리에 Git 저장소가 들어 있더라도 VCS 정보가 손실됩니다. 이 경우 빌드 클라이언트는 추가 `vcs:source`와 `vcs:revision` 빌드 옵션을 보낼 수 있으며, BuildKit은 이를 추가 메타데이터로 출처 증명에 추가합니다. `buildDefinition.externalParameters.configSource` 필드와 달리 BuildKit은 `vcs` 값을 검증하지 않으므로 이 값은 신뢰할 수 없으며 메타데이터 힌트로만 사용해야 합니다.

### `runDetails.metadata.buildkit_hermetic`

* 참조: <https://slsa.dev/spec/v1.1/provenance#extension-fields>
* `mode=min`과 `mode=max`에 포함됩니다.

이 확장 필드는 빌드가 밀폐(hermetic)되어 네트워크에 접근하지 않은 경우 true로 설정됩니다. Dockerfile에서 빌드는 `RUN` 명령을 사용하지 않거나 `--network=none` 플래그로 네트워크를 비활성화하면 밀폐됩니다.

```json
    "runDetails": {
      "metadata": {
        "buildkit_hermetic": true,
        ...
      },
    }
```

### `runDetails.metadata.buildkit_completeness`

* 참조: <https://slsa.dev/spec/v1.1/provenance#extension-fields>
* `mode=min`과 `mode=max`에 포함됩니다.

이 확장 필드는 출처 증명 정보가 완전한지를 정의합니다. SLSA v0.2의 `metadata.completeness` 필드와 비슷합니다.

`buildkit_completeness.request`는 모든 빌드 인수가 `buildDefinition.externalParameters.request` 필드에 포함된 경우 true입니다. `min` 모드로 빌드하면 빌드 인수가 출처 증명 정보에 포함되지 않으므로 요청이 완전하지 않습니다. 프런트엔드를 사용하지 않은 직접 LLB 빌드에서도 요청이 완전하지 않습니다.

`buildkit_completeness.resolvedDependencies`는 `buildDefinition.resolvedDependencies` 필드에 빌드의 모든 의존성이 포함된 경우 true입니다. 로컬 디렉터리의 추적되지 않는 소스에서 빌드하면 의존성이 완전하지 않지만, 원격 Git 저장소에서 빌드하면 BuildKit이 모든 의존성을 추적할 수 있으므로 `buildkit_completeness.resolvedDependencies`가 true입니다.

```json
    "runDetails": {
      "metadata": {
        "buildkit_completeness": {
          "request": true,
          "resolvedDependencies": true
        },
        ...
      },
    }
```

### `runDetails.metadata.buildkit_reproducible`

* 참조: <https://slsa.dev/spec/v1.1/provenance#extension-fields>
* `mode=min`과 `mode=max`에 포함됩니다.

이 확장 필드는 빌드 결과가 바이트 단위로 재현 가능해야 하는지를 정의합니다. SLSA v0.2의 `metadata.reproducible` 필드와 비슷합니다. 이 값은 사용자가 `reproducible=true` 증명 매개변수로 설정할 수 있습니다.

```json
    "runDetails": {
      "metadata": {
        "buildkit_reproducible": false,
        ...
      },
    }
```

## SLSA v0.2

### `builder.id`

* 참조: <https://slsa.dev/spec/v0.2/provenance#builder.id>
* `mode=min`과 `mode=max`에 포함됩니다.

이 필드는 사용할 수 있는 경우 빌드의 URL로 설정됩니다.

```json
    "builder": {
      "id": "https://github.com/docker/buildx/actions/runs/3709599520"
    },
```

!!! note "Note"

    이 값은 `builder-id` 증명 매개변수를 사용해 설정할 수 있습니다.

### `buildType`

* 참조: <https://slsa.dev/spec/v0.2/provenance#buildType>
* `mode=min`과 `mode=max`에 포함됩니다.

`buildType` 필드는 `https://mobyproject.org/buildkit@v1`로 설정되며, 출처 증명 콘텐츠의 구조를 판단하는 데 사용할 수 있습니다.

```json
    "buildType": "https://mobyproject.org/buildkit@v1",
```

### `invocation.configSource`

* 참조: <https://slsa.dev/spec/v0.2/provenance#invocation.configSource>
* `mode=min`과 `mode=max`에 포함됩니다.

빌드를 초기화한 구성을 설명합니다.

```json
    "invocation": {
      "configSource": {
        "uri": "https://github.com/moby/buildkit.git#refs/tags/v0.11.0",
        "digest": {
          "sha1": "4b220de5058abfd01ff619c9d2ff6b09a049bea0"
        },
        "entryPoint": "Dockerfile"
      },
      ...
    },
```

Git이나 HTTP URL 같은 원격 컨텍스트에서 초기화된 빌드의 경우, 이 객체는 `uri`와 `digest` 필드에 컨텍스트 URL과 불변 다이제스트를 정의합니다. Dockerfile 같은 로컬 프런트엔드를 사용하는 빌드의 경우, `entryPoint` 필드는 빌드를 초기화한 프런트엔드 파일의 경로(`filename` 프런트엔드 옵션)를 정의합니다.

### `invocation.parameters`

* 참조: <https://slsa.dev/spec/v0.2/provenance#invocation.parameters>
* `mode=min`에 부분적으로 포함됩니다.

빌드에 전달된 빌드 입력을 설명합니다.

```json
    "invocation": {
      "parameters": {
        "frontend": "gateway.v0",
        "args": {
          "build-arg:BUILDKIT_CONTEXT_KEEP_GIT_DIR": "1",
          "label:FOO": "bar",
          "source": "docker/dockerfile-upstream:master",
          "target": "release"
        },
        "secrets": [
          {
            "id": "GIT_AUTH_HEADER",
            "optional": true
          },
          ...
        ],
        "ssh": [],
        "locals": []
      },
      ...
    },
```

다음 필드는 `mode=min`과 `mode=max` 모두에 포함됩니다.

- `locals`는 빌드 컨텍스트와 프런트엔드 파일을 포함해 빌드에 사용된 로컬 소스를 나열합니다.
- `frontend`는 빌드에 사용된 BuildKit 프런트엔드의 유형을 정의합니다. 현재는 `dockerfile.v0` 또는 `gateway.v0`일 수 있습니다.
- `args`는 BuildKit 프런트엔드에 전달된 빌드 인수를 정의합니다.

    `args` 객체 안의 키는 BuildKit이 받는 그대로의 옵션을 반영합니다. 예를 들어 빌드 인수와 레이블에는 `build-arg`와 `label` 접두사가 사용되고, `target` 키는 빌드된 대상 스테이지를 정의합니다. `source` 키는 Gateway 프런트엔드를 사용하는 경우 그 소스 이미지를 정의합니다.

다음 필드는 `mode=max`에만 포함됩니다.

- `secrets`는 빌드 중에 사용된 시크릿을 정의합니다. 실제 시크릿 값은 포함되지 않는다는 점에 유의하세요.
- `ssh`는 빌드 중에 사용된 ssh 포워딩을 정의합니다.

### `invocation.environment`

* 참조: <https://slsa.dev/spec/v0.2/provenance#invocation.environment>
* `mode=min`과 `mode=max`에 포함됩니다.

```json
    "invocation": {
      "environment": {
        "platform": "linux/amd64"
      },
      ...
    },
```

BuildKit이 현재 설정하는 유일한 값은 현재 빌드 머신의 `platform`입니다. 이는 반드시 빌드 결과의 플랫폼은 아니며, 빌드 결과의 플랫폼은 `in-toto` subject 필드에서 확인할 수 있다는 점에 유의하세요.

### `materials`

* 참조: <https://slsa.dev/spec/v0.2/provenance#materials>
* `mode=min`과 `mode=max`에 포함됩니다.

빌드의 일부였던 모든 외부 아티팩트를 정의합니다. 값은 아티팩트의 유형에 따라 다릅니다.

- 이미지의 소스 코드가 들어 있는 Git 저장소의 URL
- 원격 tarball에서 빌드하거나 Dockerfile의 `ADD` 명령을 사용해 포함한 경우 HTTP URL
- 빌드 중에 사용된 모든 Docker 이미지

Docker 이미지의 URL은 [Package URL](https://github.com/package-url/purl-spec) 형식입니다.

모든 빌드 재료에는 아티팩트의 불변 체크섬이 포함됩니다. 변경 가능한 태그에서 빌드하는 경우, 다이제스트 정보를 사용해 빌드를 실행했을 때와 비교해 아티팩트가 업데이트되었는지 판단할 수 있습니다.

```json
    "materials": [
      {
        "uri": "pkg:docker/alpine@3.17?platform=linux%2Famd64",
        "digest": {
          "sha256": "8914eb54f968791faf6a8638949e480fef81e697984fba772b3976835194c6d4"
        }
      },
      {
        "uri": "https://github.com/moby/buildkit.git#refs/tags/v0.11.0",
        "digest": {
          "sha1": "4b220de5058abfd01ff619c9d2ff6b09a049bea0"
        }
      },
      ...
    ],
```

### `buildConfig`

* 참조: <https://slsa.dev/spec/v0.2/provenance#buildConfig>
* `mode=max`에만 포함됩니다.

빌드 중에 수행된 빌드 단계를 정의합니다.

BuildKit은 내부적으로 LLB 정의를 사용해 빌드 단계를 실행합니다. 빌드 단계의 LLB 정의는 `buildConfig.llbDefinition` 필드에 정의됩니다.

각 LLB 단계는 [LLB ProtoBuf API](https://github.com/moby/buildkit/blob/v0.10.0/solver/pb/ops.proto)의 JSON 정의입니다. LLB 그래프에서 정점의 의존성은 각 단계의 `inputs` 필드에서 찾을 수 있습니다.

```json
  "buildConfig": {
    "llbDefinition": [
      {
        "id": "step0",
        "op": {
          "Op": {
            "exec": {
              "meta": {
                "args": [
                  "/bin/sh",
                  "-c",
                  "go build ."
                ],
                "env": [
                  "PATH=/go/bin:/usr/local/go/bin:/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin",
                  "GOPATH=/go",
                  "GOFLAGS=-mod=vendor",
                ],
                "cwd": "/src",
              },
              "mounts": [...]
            }
          },
          "platform": {...},
        },
        "inputs": [
          "step8:0",
          "step2:0",
        ]
      },
      ...
    ]
  },
```

### `metadata.buildInvocationId`

* 참조: <https://slsa.dev/spec/v0.2/provenance#buildInvocationId>
* `mode=min`과 `mode=max`에 포함됩니다.

빌드 호출의 고유 식별자입니다. 단일 빌드 요청으로 다중 플랫폼 이미지를 빌드하는 경우, 이미지의 모든 플랫폼 버전이 이 값을 공유합니다.

```json
    "metadata": {
      "buildInvocationID": "rpv7a389uzil5lqmrgwhijwjz",
      ...
    },
```

### `metadata.buildStartedOn`

* 참조: <https://slsa.dev/spec/v0.2/provenance#buildStartedOn>
* `mode=min`과 `mode=max`에 포함됩니다.

빌드가 시작된 타임스탬프입니다.

```json
    "metadata": {
      "buildStartedOn": "2021-11-17T15:00:00Z",
      ...
    },
```

### `metadata.buildFinishedOn`

* 참조: <https://slsa.dev/spec/v0.2/provenance#buildFinishedOn>
* `mode=min`과 `mode=max`에 포함됩니다.

빌드가 완료된 타임스탬프입니다.

```json
    "metadata": {
      "buildFinishedOn": "2021-11-17T15:01:00Z",
      ...
    },
```

### `metadata.completeness`

* 참조: <https://slsa.dev/spec/v0.2/provenance#metadata.completeness>
* `mode=min`과 `mode=max`에 포함됩니다.

출처 증명 정보가 완전한지를 정의합니다.

`completeness.parameters`는 모든 빌드 인수가 `parameters` 필드에 포함된 경우 true입니다. `min` 모드로 빌드하면 빌드 인수가 출처 증명 정보에 포함되지 않으므로 매개변수가 완전하지 않습니다. 프런트엔드를 사용하지 않은 직접 LLB 빌드에서도 매개변수가 완전하지 않습니다.

`completeness.environment`는 BuildKit 빌드에서 항상 true입니다.

`completeness.materials`는 `materials` 필드에 빌드의 모든 의존성이 포함된 경우 true입니다. 로컬 디렉터리의 추적되지 않는 소스에서 빌드하면 재료가 완전하지 않지만, 원격 Git 저장소에서 빌드하면 BuildKit이 모든 재료를 추적할 수 있으므로 `completeness.materials`가 true입니다.

```json
    "metadata": {
      "completeness": {
        "parameters": true,
        "environment": true,
        "materials": true
      },
      ...
    },
```

### `metadata.reproducible`

* 참조: <https://slsa.dev/spec/v0.2/provenance#metadata.reproducible>
* `mode=min`과 `mode=max`에 포함됩니다.

빌드 결과가 바이트 단위로 재현 가능해야 하는지를 정의합니다. 이 값은 사용자가 `reproducible=true` 증명 매개변수로 설정할 수 있습니다.

```json
    "metadata": {
      "reproducible": false,
      ...
    },
```

### `metadata.https://mobyproject.org/buildkit@v1#hermetic`

`mode=min`과 `mode=max`에 포함됩니다.

이 확장 필드는 빌드가 밀폐(hermetic)되어 네트워크에 접근하지 않은 경우 true로 설정됩니다. Dockerfile에서 빌드는 `RUN` 명령을 사용하지 않거나 `--network=none` 플래그로 네트워크를 비활성화하면 밀폐됩니다.

```json
    "metadata": {
      "https://mobyproject.org/buildkit@v1#hermetic": true,
      ...
    },
```

### `metadata.https://mobyproject.org/buildkit@v1#metadata`

`mode=min`에 부분적으로 포함됩니다.

이 확장 필드는 SLSA 출처 증명 사양에 속하지 않는 BuildKit 전용 추가 메타데이터를 정의합니다.

```json
    "metadata": {
      "https://mobyproject.org/buildkit@v1#metadata": {
        "source": {...},
        "layers": {...},
        "vcs": {...},
      },
      ...
    },
```

#### `source`

`mode=max`에만 포함됩니다.

`buildConfig.llbDefinition` 필드에 정의된 LLB 빌드 단계와 원본 소스 코드(예: Dockerfile 명령) 사이의 소스 매핑을 정의합니다. `source.locations` 필드에는 LLB 단계에서 실행된 모든 Dockerfile 명령의 범위가 들어 있습니다. `source.infos` 배열에는 소스 코드 자체가 들어 있습니다. 이 매핑은 BuildKit 프런트엔드가 LLB 정의를 만들 때 제공한 경우에 존재합니다.

#### `layers`

`mode=max`에만 포함됩니다.

`buildConfig.llbDefinition`에 정의된 LLB 빌드 단계 마운트와 이에 해당하는 레이어의 OCI 디스크립터 사이의 레이어 매핑을 정의합니다. 이 매핑은 레이어 데이터를 사용할 수 있었던 경우에 존재하며, 일반적으로 증명이 이미지에 대한 것이거나 빌드 단계가 빌드의 일부로 이미지 데이터를 풀한 경우입니다.

#### `vcs`

`mode=min`과 `mode=max`에 포함됩니다.

빌드에 사용된 버전 관리 시스템의 선택적 메타데이터를 정의합니다. 빌드가 Git 저장소의 원격 컨텍스트를 사용하면 BuildKit은 버전 관리 시스템의 세부 정보를 자동으로 추출해 `invocation.configSource` 필드에 표시합니다. 그러나 빌드가 로컬 디렉터리의 소스를 사용하면 그 디렉터리에 Git 저장소가 들어 있더라도 VCS 정보가 손실됩니다. 이 경우 빌드 클라이언트는 추가 `vcs:source`와 `vcs:revision` 빌드 옵션을 보낼 수 있으며, BuildKit은 이를 추가 메타데이터로 출처 증명에 추가합니다. `invocation.configSource` 필드와 달리 BuildKit은 `vcs` 값을 검증하지 않으므로 이 값은 신뢰할 수 없으며 메타데이터 힌트로만 사용해야 합니다.
