<!-- 원문: https://docs.github.com/en/actions/how-tos/manage-runners/self-hosted-runners/customize-containers | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 작업에서 사용하는 컨테이너 사용자 지정하기

자체 호스팅 러너가 작업의 컨테이너를 호출하는 방식을 사용자 지정할 수 있습니다.

!!! note "Note"

    이 기능은 현재 공개 미리 보기 상태이며 변경될 수 있습니다.

## 컨테이너 사용자 지정 정보

GitHub Actions에서는 워크플로 파일의 `container:` 문을 사용해 컨테이너 안에서 작업을 실행할 수 있습니다. 자세한 내용은 [컨테이너에서 작업 실행하기](../../write-workflows/choose-where-workflows-run/run-jobs-in-a-container.md)를 참고하세요. 컨테이너 기반 작업을 처리하기 위해 자체 호스팅 러너는 각 작업에 대해 컨테이너를 만듭니다.

GitHub Actions는 자체 호스팅 러너가 컨테이너를 만드는 방식을 사용자 지정할 수 있는 명령을 지원합니다. 예를 들어 이러한 명령을 사용해 Kubernetes나 Podman으로 컨테이너를 관리할 수 있으며, 컨테이너를 호출하는 데 사용되는 `docker run`이나 `docker create` 명령을 사용자 지정할 수도 있습니다. 사용자 지정 명령은 스크립트로 실행되며, 이 스크립트는 러너에 특정 환경 변수가 설정되어 있으면 자동으로 트리거됩니다. 자세한 내용은 아래의 [사용자 지정 스크립트 트리거하기](#triggering-the-customization-script)를 참고하세요.

이 사용자 지정은 Linux 기반 자체 호스팅 러너에서만 사용할 수 있으며 root 사용자 액세스는 필요하지 않습니다.

## 컨테이너 사용자 지정 명령

GitHub Actions에는 컨테이너 사용자 지정을 위한 다음 명령이 포함되어 있습니다.

- [`prepare_job`](#prepare_job): 작업이 시작될 때 호출됩니다.
- [`cleanup_job`](#cleanup_job): 작업이 끝날 때 호출됩니다.
- [`run_container_step`](#run_container_step): 작업의 각 컨테이너 액션마다 한 번씩 호출됩니다.
- [`run_script_step`](#run_script_step): 컨테이너 액션이 아닌 모든 단계를 실행합니다.

이러한 사용자 지정 명령은 각각 자체 JSON 파일에 정의해야 합니다. 파일 이름은 명령 이름과 일치해야 하며 확장자는 `.json`입니다. 예를 들어 `prepare_job` 명령은 `prepare_job.json`에 정의합니다. 그러면 이러한 JSON 파일은 기본 `index.js` 스크립트의 일부로 자체 호스팅 러너에서 함께 실행됩니다. 이 프로세스는 [사용자 지정 스크립트 생성하기](#generating-the-customization-script)에서 더 자세히 설명합니다.

이러한 명령에는 구성 인수도 포함되며, 아래에서 더 자세히 설명합니다.

### `prepare_job`

`prepare_job` 명령은 작업이 시작될 때 호출됩니다. GitHub Actions는 작업에 있는 모든 작업 컨테이너나 서비스 컨테이너를 전달합니다. 이 명령은 작업에 서비스 컨테이너나 작업 컨테이너가 있으면 호출됩니다.

GitHub Actions는 `prepare_job` 명령에서 다음 태스크를 수행한다고 가정합니다.

- 필요한 경우 이전 작업에서 남은 것을 정리합니다.
- 필요한 경우 네트워크를 만듭니다.
- 작업 컨테이너와 서비스 컨테이너를 풀합니다.
- 작업 컨테이너를 시작합니다.
- 서비스 컨테이너를 시작합니다.
- GitHub Actions에 필요한 다음 정보를 응답 파일에 씁니다.

    - 필수: 컨테이너가 `alpine` linux 컨테이너인지 명시합니다(`isAlpine` 부울 사용).
    - 선택 사항: 작업 컨텍스트에 설정하려는 모든 컨텍스트 필드입니다. 설정하지 않으면 사용자가 사용할 수 없습니다. 자세한 내용은 [컨텍스트 레퍼런스](../../../reference/workflows-and-actions/contexts.md#job-context)를 참고하세요.

- 상태 확인이 성공하고 작업/서비스 컨테이너가 시작되면 `0`을 반환합니다.

#### `prepare_job`의 인수

- `jobContainer`: **선택 사항**. 지정된 작업 컨테이너에 대한 정보가 포함된 객체입니다.

    - `image`: **필수**. Docker 이미지가 포함된 문자열입니다.
    - `workingDirectory`: **필수**. 작업 디렉터리의 절대 경로가 포함된 문자열입니다.
    - `createOptions`: **선택 사항**. YAML에 지정된 선택적 *create* 옵션입니다. 자세한 내용은 [컨테이너에서 작업 실행하기](../../write-workflows/choose-where-workflows-run/run-jobs-in-a-container.md#example-running-a-job-within-a-container)를 참고하세요.
    - `environmentVariables`: **선택 사항**. 키 환경 변수의 맵을 설정합니다.
    - `userMountVolumes`: **선택 사항**. YAML에 설정된 사용자 마운트 볼륨의 배열입니다. 자세한 내용은 [컨테이너에서 작업 실행하기](../../write-workflows/choose-where-workflows-run/run-jobs-in-a-container.md#example-running-a-job-within-a-container)를 참고하세요.

        - `sourceVolumePath`: **필수**. Docker 컨테이너에 마운트될 볼륨의 원본 경로입니다.
        - `targetVolumePath`: **필수**. Docker 컨테이너에 마운트될 볼륨의 대상 경로입니다.
        - `readOnly`: **필수**. 마운트가 읽기 전용이어야 하는지 여부를 결정합니다.

    - `systemMountVolumes`: **필수**. 컨테이너에 마운트할 마운트의 배열이며, 필드는 위와 같습니다.

        - `sourceVolumePath`: **필수**. Docker 컨테이너에 마운트될 볼륨의 원본 경로입니다.
        - `targetVolumePath`: **필수**. Docker 컨테이너에 마운트될 볼륨의 대상 경로입니다.
        - `readOnly`: **필수**. 마운트가 읽기 전용이어야 하는지 여부를 결정합니다.

    - `registry` **선택 사항**. 비공개 컨테이너 레지스트리의 Docker 레지스트리 자격 증명입니다.

        - `username`: **선택 사항**. 레지스트리 계정의 사용자 이름입니다.
        - `password`: **선택 사항**. 레지스트리 계정의 비밀번호입니다.
        - `serverUrl`: **선택 사항**. 레지스트리 URL입니다.

    - `portMappings`: **선택 사항**. 컨테이너에 매핑할 *source:target* 포트의 키 값 해시입니다.

- `services`: **선택 사항**. 시작할 서비스 컨테이너의 배열입니다.

    - `contextName`: **필수**. 작업 컨텍스트에 있는 서비스의 이름입니다.
    - `image`: **필수**. Docker 이미지가 포함된 문자열입니다.
    - `createOptions`: **선택 사항**. YAML에 지정된 선택적 *create* 옵션입니다. 자세한 내용은 [컨테이너에서 작업 실행하기](../../write-workflows/choose-where-workflows-run/run-jobs-in-a-container.md#example-running-a-job-within-a-container)를 참고하세요.
    - `environmentVariables`: **선택 사항**. 키 환경 변수의 맵을 설정합니다.
    - `userMountVolumes`: **선택 사항**. 컨테이너에 마운트할 마운트의 배열이며, 필드는 위와 같습니다.

        - `sourceVolumePath`: **필수**. Docker 컨테이너에 마운트될 볼륨의 원본 경로입니다.
        - `targetVolumePath`: **필수**. Docker 컨테이너에 마운트될 볼륨의 대상 경로입니다.
        - `readOnly`: **필수**. 마운트가 읽기 전용이어야 하는지 여부를 결정합니다.

    - `registry` **선택 사항**. 비공개 컨테이너 레지스트리의 Docker 레지스트리 자격 증명입니다.

        - `username`: **선택 사항**. 레지스트리 계정의 사용자 이름입니다.
        - `password`: **선택 사항**. 레지스트리 계정의 비밀번호입니다.
        - `serverUrl`: **선택 사항**. 레지스트리 URL입니다.

    - `portMappings`: **선택 사항**. 컨테이너에 매핑할 *source:target* 포트의 키 값 해시입니다.

#### `prepare_job`의 입력 예

```json
{
  "command": "prepare_job",
  "responseFile": "/users/octocat/runner/_work/{guid}.json",
  "state": {},
  "args": {
    "jobContainer": {
      "image": "node:18",
      "workingDirectory": "/__w/octocat-test2/octocat-test2",
      "createOptions": "--cpus 1",
      "environmentVariables": {
        "NODE_ENV": "development"
      },
      "userMountVolumes": [
        {
          "sourceVolumePath": "my_docker_volume",
          "targetVolumePath": "/volume_mount",
          "readOnly": false
        }
      ],
      "systemMountVolumes": [
        {
          "sourceVolumePath": "/home/octocat/git/runner/_layout/_work",
          "targetVolumePath": "/__w",
          "readOnly": false
        },
        {
          "sourceVolumePath": "/home/octocat/git/runner/_layout/externals",
          "targetVolumePath": "/__e",
          "readOnly": true
        },
        {
          "sourceVolumePath": "/home/octocat/git/runner/_layout/_work/_temp",
          "targetVolumePath": "/__w/_temp",
          "readOnly": false
        },
        {
          "sourceVolumePath": "/home/octocat/git/runner/_layout/_work/_actions",
          "targetVolumePath": "/__w/_actions",
          "readOnly": false
        },
        {
          "sourceVolumePath": "/home/octocat/git/runner/_layout/_work/_tool",
          "targetVolumePath": "/__w/_tool",
          "readOnly": false
        },
        {
          "sourceVolumePath": "/home/octocat/git/runner/_layout/_work/_temp/_github_home",
          "targetVolumePath": "/github/home",
          "readOnly": false
        },
        {
          "sourceVolumePath": "/home/octocat/git/runner/_layout/_work/_temp/_github_workflow",
          "targetVolumePath": "/github/workflow",
          "readOnly": false
        }
      ],
      "registry": {
        "username": "octocat",
        "password": "examplePassword",
        "serverUrl": "https://index.docker.io/v1"
      },
      "portMappings": { "80": "801" }
    },
    "services": [
      {
        "contextName": "redis",
        "image": "redis",
        "createOptions": "--cpus 1",
        "environmentVariables": {},
        "userMountVolumes": [],
        "portMappings": { "80": "801" },
        "registry": {
          "username": "octocat",
          "password": "examplePassword",
          "serverUrl": "https://index.docker.io/v1"
        }
      }
    ]
  }
}
```

#### `prepare_job`의 출력 예

이 출력 예는 위의 입력에 정의된 `responseFile`의 내용입니다.

```json
{
  "state": {
    "network": "example_network_53269bd575972817b43f7733536b200c",
    "jobContainer": "82e8219701fe096a35941d869cf3d71af1d943b5d8bdd718857fb87ac3042480",
    "serviceContainers": {
      "redis": "60972d9aa486605e66b0dad4abb678dc3d9116f536579e418176eedb8abb9105"
    }
  },
  "context": {
    "container": {
      "id": "82e8219701fe096a35941d869cf3d71af1d943b5d8bdd718857fb87ac3042480",
      "network": "example_network_53269bd575972817b43f7733536b200c"
    },
    "services": {
      "redis": {
        "id": "60972d9aa486605e66b0dad4abb678dc3d9116f536579e418176eedb8abb9105",
        "ports": {
          "8080": "8080"
        },
        "network": "example_network_53269bd575972817b43f7733536b200c"
      }
    },
    "isAlpine": true
  }
}
```

### `cleanup_job`

`cleanup_job` 명령은 작업이 끝날 때 호출됩니다. GitHub Actions는 `cleanup_job` 명령에서 다음 태스크를 수행한다고 가정합니다.

- 실행 중인 서비스 컨테이너나 작업 컨테이너(또는 이에 상응하는 파드)를 중지합니다.
- 네트워크를 중지합니다(있는 경우).
- 작업 컨테이너나 서비스 컨테이너(또는 이에 상응하는 파드)를 삭제합니다.
- 네트워크를 삭제합니다(있는 경우).
- 작업을 위해 만들어진 그 밖의 모든 것을 정리합니다.

#### `cleanup_job`의 인수

`cleanup_job`에는 인수가 제공되지 않습니다.

#### `cleanup_job`의 입력 예

```json
{
  "command": "cleanup_job",
  "responseFile": null,
  "state": {
    "network": "example_network_53269bd575972817b43f7733536b200c",
    "jobContainer": "82e8219701fe096a35941d869cf3d71af1d943b5d8bdd718857fb87ac3042480",
    "serviceContainers": {
      "redis": "60972d9aa486605e66b0dad4abb678dc3d9116f536579e418176eedb8abb9105"
    }
  },
  "args": {}
}
```

#### `cleanup_job`의 출력 예

`cleanup_job`에는 예상되는 출력이 없습니다.

### `run_container_step`

`run_container_step` 명령은 작업의 각 컨테이너 액션마다 한 번씩 호출됩니다. GitHub Actions는 `run_container_step` 명령에서 다음 태스크를 수행한다고 가정합니다.

- 필요한 컨테이너를 풀하거나 빌드합니다(할 수 없으면 실패합니다).
- 컨테이너 액션을 실행하고 컨테이너의 종료 코드를 반환합니다.
- 모든 단계 로그 출력을 stdout과 stderr로 스트리밍합니다.
- 컨테이너가 실행된 후 컨테이너를 정리합니다.

#### `run_container_step`의 인수

- `image`: **선택 사항**. docker 이미지가 포함된 문자열입니다. 없으면 dockerfile을 제공해야 합니다.
- `dockerfile`: **선택 사항**. dockerfile의 경로가 포함된 문자열입니다. 없으면 이미지를 제공해야 합니다.
- `entryPointArgs`: **선택 사항**. 진입점 인수가 포함된 목록입니다.
- `entryPoint`: **선택 사항**. 기본 이미지 진입점을 덮어써야 하는 경우 사용할 컨테이너 진입점입니다.
- `workingDirectory`: **필수**. 작업 디렉터리의 절대 경로가 포함된 문자열입니다.
- `createOptions`: **선택 사항**. YAML에 지정된 선택적 *create* 옵션입니다. 자세한 내용은 [컨테이너에서 작업 실행하기](../../write-workflows/choose-where-workflows-run/run-jobs-in-a-container.md#example-running-a-job-within-a-container)를 참고하세요.
- `environmentVariables`: **선택 사항**. 키 환경 변수의 맵을 설정합니다.
- `prependPath`: **선택 사항**. `$PATH` 변수 앞에 추가할 추가 경로의 배열입니다.
- `userMountVolumes`: **선택 사항**. YAML에 설정된 사용자 마운트 볼륨의 배열입니다. 자세한 내용은 [컨테이너에서 작업 실행하기](../../write-workflows/choose-where-workflows-run/run-jobs-in-a-container.md#example-running-a-job-within-a-container)를 참고하세요.

    - `sourceVolumePath`: **필수**. Docker 컨테이너에 마운트될 볼륨의 원본 경로입니다.
    - `targetVolumePath`: **필수**. Docker 컨테이너에 마운트될 볼륨의 대상 경로입니다.
    - `readOnly`: **필수**. 마운트가 읽기 전용이어야 하는지 여부를 결정합니다.

- `systemMountVolumes`: **필수**. 컨테이너에 마운트할 마운트의 배열이며, 위와 같은 필드를 사용합니다.

    - `sourceVolumePath`: **필수**. Docker 컨테이너에 마운트될 볼륨의 원본 경로입니다.
    - `targetVolumePath`: **필수**. Docker 컨테이너에 마운트될 볼륨의 대상 경로입니다.
    - `readOnly`: **필수**. 마운트가 읽기 전용이어야 하는지 여부를 결정합니다.

- `registry` **선택 사항**. 비공개 컨테이너 레지스트리의 Docker 레지스트리 자격 증명입니다.

    - `username`: **선택 사항**. 레지스트리 계정의 사용자 이름입니다.
    - `password`: **선택 사항**. 레지스트리 계정의 비밀번호입니다.
    - `serverUrl`: **선택 사항**. 레지스트리 URL입니다.

- `portMappings`: **선택 사항**. 컨테이너에 매핑할 *source:target* 포트의 키 값 해시입니다.

#### 이미지의 입력 예

Docker 이미지를 사용하는 경우 `"image":` 매개변수에 이미지 이름을 지정할 수 있습니다.

```json
{
  "command": "run_container_step",
  "responseFile": null,
  "state": {
    "network": "example_network_53269bd575972817b43f7733536b200c",
    "jobContainer": "82e8219701fe096a35941d869cf3d71af1d943b5d8bdd718857fb87ac3042480",
    "serviceContainers": {
      "redis": "60972d9aa486605e66b0dad4abb678dc3d9116f536579e418176eedb8abb9105"
    }
  },
  "args": {
    "image": "node:18",
    "dockerfile": null,
    "entryPointArgs": ["-f", "/dev/null"],
    "entryPoint": "tail",
    "workingDirectory": "/__w/octocat-test2/octocat-test2",
    "createOptions": "--cpus 1",
    "environmentVariables": {
      "NODE_ENV": "development"
    },
    "prependPath": ["/foo/bar", "bar/foo"],
    "userMountVolumes": [
      {
        "sourceVolumePath": "my_docker_volume",
        "targetVolumePath": "/volume_mount",
        "readOnly": false
      }
    ],
    "systemMountVolumes": [
      {
        "sourceVolumePath": "/home/octocat/git/runner/_layout/_work",
        "targetVolumePath": "/__w",
        "readOnly": false
      },
      {
        "sourceVolumePath": "/home/octocat/git/runner/_layout/externals",
        "targetVolumePath": "/__e",
        "readOnly": true
      },
      {
        "sourceVolumePath": "/home/octocat/git/runner/_layout/_work/_temp",
        "targetVolumePath": "/__w/_temp",
        "readOnly": false
      },
      {
        "sourceVolumePath": "/home/octocat/git/runner/_layout/_work/_actions",
        "targetVolumePath": "/__w/_actions",
        "readOnly": false
      },
      {
        "sourceVolumePath": "/home/octocat/git/runner/_layout/_work/_tool",
        "targetVolumePath": "/__w/_tool",
        "readOnly": false
      },
      {
        "sourceVolumePath": "/home/octocat/git/runner/_layout/_work/_temp/_github_home",
        "targetVolumePath": "/github/home",
        "readOnly": false
      },
      {
        "sourceVolumePath": "/home/octocat/git/runner/_layout/_work/_temp/_github_workflow",
        "targetVolumePath": "/github/workflow",
        "readOnly": false
      }
    ],
    "registry": null,
    "portMappings": { "80": "801" }
  }
}
```

#### Dockerfile의 입력 예

컨테이너가 Dockerfile로 정의된 경우, 이 예는 `"dockerfile":` 매개변수를 사용해 입력에 `Dockerfile`의 경로를 지정하는 방법을 보여 줍니다.

```json
{
  "command": "run_container_step",
  "responseFile": null,
  "state": {
    "network": "example_network_53269bd575972817b43f7733536b200c",
    "jobContainer": "82e8219701fe096a35941d869cf3d71af1d943b5d8bdd718857fb87ac3042480",
    "services": {
      "redis": "60972d9aa486605e66b0dad4abb678dc3d9116f536579e418176eedb8abb9105"
    }
  },
  "args": {
    "image": null,
    "dockerfile": "/__w/_actions/foo/dockerfile",
    "entryPointArgs": ["hello world"],
    "entryPoint": "echo",
    "workingDirectory": "/__w/octocat-test2/octocat-test2",
    "createOptions": "--cpus 1",
    "environmentVariables": {
      "NODE_ENV": "development"
    },
    "prependPath": ["/foo/bar", "bar/foo"],
    "userMountVolumes": [
      {
        "sourceVolumePath": "my_docker_volume",
        "targetVolumePath": "/volume_mount",
        "readOnly": false
      }
    ],
    "systemMountVolumes": [
      {
        "sourceVolumePath": "/home/octocat/git/runner/_layout/_work",
        "targetVolumePath": "/__w",
        "readOnly": false
      },
      {
        "sourceVolumePath": "/home/octocat/git/runner/_layout/externals",
        "targetVolumePath": "/__e",
        "readOnly": true
      },
      {
        "sourceVolumePath": "/home/octocat/git/runner/_layout/_work/_temp",
        "targetVolumePath": "/__w/_temp",
        "readOnly": false
      },
      {
        "sourceVolumePath": "/home/octocat/git/runner/_layout/_work/_actions",
        "targetVolumePath": "/__w/_actions",
        "readOnly": false
      },
      {
        "sourceVolumePath": "/home/octocat/git/runner/_layout/_work/_tool",
        "targetVolumePath": "/__w/_tool",
        "readOnly": false
      },
      {
        "sourceVolumePath": "/home/octocat/git/runner/_layout/_work/_temp/_github_home",
        "targetVolumePath": "/github/home",
        "readOnly": false
      },
      {
        "sourceVolumePath": "/home/octocat/git/runner/_layout/_work/_temp/_github_workflow",
        "targetVolumePath": "/github/workflow",
        "readOnly": false
      }
    ],
    "registry": null,
    "portMappings": { "80": "801" }
  }
}
```

#### `run_container_step`의 출력 예

`run_container_step`에는 예상되는 출력이 없습니다.

### `run_script_step`

GitHub Actions는 다음 태스크를 수행한다고 가정합니다.

- 제공된 스크립트를 작업 컨테이너 안에서 호출하고 종료 코드를 반환합니다.
- 모든 단계 로그 출력을 stdout과 stderr로 스트리밍합니다.

#### `run_script_step`의 인수

- `entryPointArgs`: **선택 사항**. 진입점 인수가 포함된 목록입니다.
- `entryPoint`: **선택 사항**. 기본 이미지 진입점을 덮어써야 하는 경우 사용할 컨테이너 진입점입니다.
- `prependPath`: **선택 사항**. `$PATH` 변수 앞에 추가할 추가 경로의 배열입니다.
- `workingDirectory`: **필수**. 작업 디렉터리의 절대 경로가 포함된 문자열입니다.
- `environmentVariables`: **선택 사항**. 키 환경 변수의 맵을 설정합니다.

#### `run_script_step`의 입력 예

```json
{
  "command": "run_script_step",
  "responseFile": null,
  "state": {
    "network": "example_network_53269bd575972817b43f7733536b200c",
    "jobContainer": "82e8219701fe096a35941d869cf3d71af1d943b5d8bdd718857fb87ac3042480",
    "serviceContainers": {
      "redis": "60972d9aa486605e66b0dad4abb678dc3d9116f536579e418176eedb8abb9105"
    }
  },
  "args": {
    "entryPointArgs": ["-e", "/runner/temp/example.sh"],
    "entryPoint": "bash",
    "environmentVariables": {
      "NODE_ENV": "development"
    },
    "prependPath": ["/foo/bar", "bar/foo"],
    "workingDirectory": "/__w/octocat-test2/octocat-test2"
  }
}
```

#### `run_script_step`의 출력 예

`run_script_step`에는 예상되는 출력이 없습니다.

## 사용자 지정 스크립트 생성하기

GitHub는 Docker와 Kubernetes용 사용자 지정 스크립트를 생성하는 방법을 보여 주는 예제 리포지토리를 만들었습니다.

!!! note "Note"

    결과 스크립트는 테스트 목적으로 제공되며, 요구 사항에 적합한지는 직접 판단해야 합니다.

1. [actions/runner-container-hooks](https://github.com/actions/runner-container-hooks) 리포지토리를 자체 호스팅 러너에 복제합니다.

1. `examples/` 디렉터리에는 각각 자체 JSON 파일이 있는 기존 사용자 지정 명령이 몇 가지 있습니다. 이러한 예를 검토하고 자체 사용자 지정 명령의 출발점으로 사용할 수 있습니다.

    - `prepare_job.json`
    - `run_script_step.json`
    - `run_container_step.json`

1. npm 패키지를 빌드합니다. 이러한 명령은 `packages/docker/dist`와 `packages/k8s/dist` 안에 `index.js` 파일을 생성합니다.

    ```shell
    npm install && npm run bootstrap && npm run build-all
    ```

결과로 생성된 `index.js`가 GitHub Actions에 의해 트리거되면 JSON 파일에 정의된 사용자 지정 명령을 실행합니다. `index.js`를 트리거하려면 다음 섹션에 설명된 대로 `ACTIONS_RUNNER_REQUIRE_JOB_CONTAINER` 환경 변수에 추가해야 합니다.

## 사용자 지정 스크립트 트리거하기

사용자 지정 스크립트는 러너에 있어야 하지만 자체 호스팅 러너 애플리케이션 디렉터리(즉, 러너 소프트웨어를 다운로드하고 압축을 푼 디렉터리)에 저장해서는 안 됩니다. 스크립트는 러너 서비스를 실행하는 서비스 계정의 보안 컨텍스트에서 실행됩니다.

!!! note "Note"

    트리거된 스크립트는 동기적으로 처리되므로 실행되는 동안 작업 실행을 차단합니다.

스크립트의 절대 경로가 포함된 다음 환경 변수가 러너에 있으면 스크립트가 자동으로 실행됩니다.

- `ACTIONS_RUNNER_CONTAINER_HOOKS`: 이 환경 변수에 정의된 스크립트는 작업이 러너에 할당되었지만 작업이 실행을 시작하기 전에 트리거됩니다.

이 환경 변수를 설정하려면 운영 체제에 추가하거나 자체 호스팅 러너 애플리케이션 디렉터리 안의 `.env`라는 파일에 추가합니다. 예를 들어 다음 `.env` 항목은 러너가 각 컨테이너 기반 작업이 실행되기 전에 `/Users/octocat/runner/index.js`에 있는 스크립트를 자동으로 실행하게 합니다.

```bash
ACTIONS_RUNNER_CONTAINER_HOOKS=/Users/octocat/runner/index.js
```

작업이 항상 컨테이너 안에서 실행되고 그에 따라 컨테이너 사용자 지정이 항상 적용되도록 하려면 자체 호스팅 러너에서 `ACTIONS_RUNNER_REQUIRE_JOB_CONTAINER` 변수를 `true`로 설정하면 됩니다. 그러면 작업 컨테이너를 지정하지 않은 작업은 실패합니다.

## 문제 해결

### 시간 제한 설정 없음

현재 `ACTIONS_RUNNER_CONTAINER_HOOKS`로 실행되는 스크립트에 사용할 수 있는 시간 제한 설정은 없습니다. 따라서 스크립트에 시간 제한 처리를 추가하는 것을 고려할 수 있습니다.

### 워크플로 실행 로그 검토하기

스크립트가 실행되고 있는지 확인하려면 해당 작업의 로그를 검토하면 됩니다. 로그를 확인하는 방법에 대한 자세한 내용은 [워크플로 실행 로그 사용하기](../../monitor-workflows/use-workflow-run-logs.md#viewing-logs-to-diagnose-failures)를 참고하세요.
