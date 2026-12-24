<!-- 원문: https://docs.astral.sh/uv/reference/internals/metadata/ | uv 0.14.0 | 라이선스: MIT 또는 Apache-2.0 | 번역 상태: 완료 -->

# 워크스페이스 메타데이터

`uv workspace metadata`는 다른 도구에서 사용할 수 있도록 워크스페이스 또는 PEP 723 스크립트에 대해 uv가 가진 정보를
JSON으로 내보냅니다. `uv.lock`이나 스크립트 lockfile의 정보에 접근하려면 이 명령의 출력을 사용하는 것이 좋습니다.
lockfile 형식은 안정적이라고 보장되지 않습니다. 스크립트의 메타데이터를 요청하려면
`--script path/to/script.py`를 전달하세요.

모듈 소유권 정보를 수집하기 전에 선택한 패키지를 설치하려면 `--sync`를 전달하세요. 동기화는 기본적으로 관련 없는 설치된
패키지를 유지합니다. 이를 제거하려면 `--exact`를 추가하세요.

기본 구조는 "resolution" 필드이며, 여기에는 `uv.lock`이 담고 있는 정확한 패키지 버전의 의존성 그래프가 들어 있습니다.

그래프의 에지는 각 노드가 정의하는 `dependencies`입니다. 노드를 설치할 때 이들도 그 `dependencies`와 함께 재귀적으로
설치되어야 합니다. 이 그래프에서 순환은 정상입니다. 각 의존성 항목에는 참조하는 노드의 `id`와,
[의존성이 어떤 플랫폼에서 필요한지 지정](https://packaging.python.org/en/latest/specifications/dependency-specifiers/#dependency-specifiers)하는
선택적 `marker`가 포함됩니다(마커가 없으면 의존성은 항상 필요합니다).

그래프에서 패키지에서 파생된 노드는 패키지의 `name`, `version`, `source`, `kind`로 고유하게 식별됩니다. 스크립트와
워크스페이스 노드는 경로로 식별됩니다. 워크스페이스 루트의 의존성 그룹 노드는 그룹 이름과 워크스페이스 경로로 식별됩니다.
모든 노드 id는 불투명한 값으로 취급해야 합니다.

그래프에는 5가지 종류의 노드가 있습니다:

- `"script"` -- PEP 723 스크립트와 그 직접 의존성
- `"workspace"` -- 워크스페이스 루트와 워크스페이스 전용 의존성 그룹
- `"package"` -- 패키지 자체
- `{ "extra": "extraname" }` -- 패키지가 정의하는 extra
- `{ "group": "groupname" }` -- 패키지나 워크스페이스 루트가 정의하는 의존성 그룹

(앞으로 [빌드 환경](../../concepts/projects/config.md#build-isolation)의 의존성을 위한 "build" 노드를 추가할
예정입니다.)

`mypackage`를 설치하려면 `"kind": "package"` 노드를 찾으세요. 이 노드에는 sdist, wheel, extra
(`optional_dependencies`), 의존성 그룹(`dependency_groups`)에 대한 정보도 포함됩니다.

`mypackage[myextra]`를 설치하려면 `mypackage`에 대해 `"kind": { "extra": "myextra" }`가 있는 노드를 찾으세요(이
노드는 항상 `mypackage`에 의존합니다). `mypackage[extra1, extra2]`를 설치하려면 `mypackage[extra1]`과
`mypackage[extra2]`에 대한 두 노드를 찾으세요.

의존성 그룹 `mypackage:mygroup`을 설치하려면 `mypackage`에 대해 `"kind": { "group": "mygroup" }`이 있는 노드를
찾으세요(의존성 그룹은 패키지 자체를 작업할 때 필요할 수 있는 것들의 목록일 뿐이므로 이 노드는 `mypackage`에 의존하지
_않습니다_).

워크스페이스 루트가 의존성 그룹을 정의하지만 그 자체가 패키지는 아니라면, 해당 `"workspace"` 노드가
`dependency_groups`를 통해 대응하는 그룹 노드 id를 제공합니다.

## 설치된 패키지

환경이 존재할 때 `environment.packages`는 lockfile에 없는 것을 포함하여 설치된 배포판의 목록입니다. 각 항목에는 설치된
이름, 버전, 메타데이터 경로, 편집 가능 상태가 들어 있습니다.

설치된 배포판은 정규화된 이름으로 선택된 해결의 패키지와 대응됩니다. 대응된 항목은 그 패키지의 해결 노드 ID를 사용합니다.
항목의 `version`은 실제로 설치된 버전을 보고합니다. 노드 ID는 불투명한 값으로 취급해야 합니다.

`modules`는 임포트 가능한 모듈 이름을 객체에 매핑하며, 그 객체의 `owners` 배열에는 `environment.packages`에 대한
`package_id` 참조가 들어 있습니다. 선택된 해결 밖에 있는 패키지의 ID는 `resolution`에 나타나지 않습니다. 비어 있으면
맵이 생략됩니다.

## 한 패키지의 여러 버전 처리하기

한 패키지의 두 버전을 하나의 Python 환경에 설치할 수는 없지만, 의존성 그래프에는 여전히 한 패키지의 여러 버전이 포함될 수
있습니다. 이는 두 가지 이유로 발생할 수 있습니다.

첫 번째는
[서로 다른 플랫폼](https://packaging.python.org/en/latest/specifications/dependency-specifiers/#dependency-specifiers)에
충돌하는 요구 사항이 있어 한 패키지의 서로 다른 버전을 사용해야 하는 경우입니다.

두 번째는 워크스페이스에 [충돌](../../concepts/resolution.md#conflicting-dependencies)이 있는 경우입니다. 이는 일부
워크스페이스 멤버나 그 extra가 상호 배타적이며 한 번에 하나만 설치할 수 있음을 의미합니다. 충돌에 대한 정보는 최상위
`conflicts` 필드에서 찾을 수 있습니다.

구체적으로 보장하는 것은 다음과 같습니다. **[마커](https://packaging.python.org/en/latest/specifications/dependency-specifiers/#dependency-specifiers)를
구체적으로 어떻게 선택하든, [충돌](../../concepts/resolution.md#conflicting-dependencies)이 없는 설치할 패키지 집합을
선택하면, 결과로 나온 설치할 패키지 집합에는 한 패키지의 여러 버전이 없습니다**.

단지 "이 워크스페이스가 사용하는 pydantic의 모든 버전"을 얻고 싶다면 노드 목록을 순회하며 모든 인스턴스를 모아도 됩니다.
하지만 그래프를 구체적으로 분석하여 실제 해결을 얻고 싶다면, 아마 `conflicts`를 참조해야 하고 특정 플랫폼에 대해
`markers`를 해결하는 방법을 이해해야 할 것입니다.

한 패키지의 여러 버전을 다룰 때 실수를 피하는 가장 좋은 방법은 의존성 그래프에 대한 질의를 워크스페이스 루트, 워크스페이스
멤버, 또는 요청한 스크립트에 대한 작업에 뿌리를 두게 하는 것입니다. 이들은 그래프의 자연스러운 진입점이며, "워크스페이스
`dev` 그룹 설치", "`member1`과 `member2[extra]` 설치", "이 스크립트에 선언된 의존성 설치" 같은 작업에 일관된 응답을 줄 수
있습니다.

다르게 표현하면, 가능하면 _노드를 찾기 위해 `resolution` 객체를 순회하는 것을 피해야 합니다_. 메타데이터의 다른 부분에서
제공된 id를 사용하여 `resolution`을 맵처럼만 접근하세요. 워크스페이스의 경우 워크스페이스 루트는 `workspace.id`이고 패키지
진입점은 `members` 배열에 나열됩니다. 스크립트의 경우 최초 id는 `script.id`입니다. 거기서부터 의존성 에지를 따라 다른
패키지를 재귀적으로 발견할 수 있습니다.

따라서 의존성 그래프에서 anyio의 노드를 직접 찾으려고 하기보다, 어떤 워크스페이스 멤버를 설치될 것처럼 분석하고 싶은지
결정해야 합니다. 설치하려는 것들의 `dependencies`를 순회하다 보면 anyio의 인스턴스를 방문할 수 있으며, 그것이 사용해야 할
인스턴스입니다. anyio의 인스턴스를 여러 개 방문한다면, uv라면 절대 선택하지 않을 충돌하는 설치 대상 집합을 선택했다는
뜻입니다.

예를 들어 워크스페이스 멤버 `mypackage`의 `dev` 의존성 그룹 설치를 분석하고 싶다면 다음과 같은 모습이 됩니다:

```python
member = find_by_name(metadata.members, "mypackage")
member_node = metadata.resolution[member.id]
group = find_by_name(member_node.dependency_groups, "dev")
group_node = metadata.resolution[group.id]
visit(metadata, [group_node])
```

워크스페이스 루트에 정의된 의존성 그룹은 워크스페이스 노드를 통해 조회하세요:

```python
workspace_node = metadata.resolution[metadata.workspace.id]
group = find_by_name(workspace_node.dependency_groups, "dev")
group_node = metadata.resolution[group.id]
visit(metadata, [group_node])
```

특정한 두 워크스페이스 멤버를 함께 설치하는 것을 분석하고 싶다면 다음과 같은 모습이 됩니다:

```python
to_analyze = []
for member_name in ["package1", "package2"]:
    member = find_by_name(metadata.members, member_name)
    member_node = metadata.resolution[member.id]
    to_analyze.append(member_node)
visit(metadata, to_analyze)
```

스크립트의 경우 정확히 같은 방식으로 해당 해결 노드에서 시작하세요:

```python
script_node = metadata.resolution[metadata.script.id]
visit(metadata, [script_node])
```

여기서 `visit`은 깊이 우선 탐색 같은, 좋아하는 그래프 순회 알고리즘입니다:

```python
def visit(metadata: UvMetadata, to_analyze: list[Node]):
    visited = set()
    while len(to_analyze) > 0:
        node = to_analyze.pop()

        # Handle cycles by avoiding revisiting nodes
        if node.id in visited:
            continue
        visited.add(node.id)

        # We also need to analyze its dependencies
        for dependency in node.dependencies:
            # Only follow edges if they satisfy the desired platform's markers
            if dependency.marker and not satisfies(platform, dependency.marker):
                continue
            to_analyze.append(metadata.resolution[dependency.id])

        # Analyze any package node we encounter
        if node.kind == "package":
            print(node.name, node.version, node.source)
```

## 스키마

`preview` 스키마를 요청하려면 `uv workspace metadata --output-version preview`를 사용하세요. 현재 지원되는 유일한
버전입니다. 플래그를 생략하거나 지원되지 않는 버전을 요청하면 uv는 지원하는 최신 스키마를 반환합니다.
`schema.version` 필드는 반환된 버전을 나타냅니다.

형식의 전체 JSON 스키마는 형식이 확정되면 제공될 예정입니다.

다음은 사람이 읽을 수 있도록 주석을 단 예입니다:

```js
{
  // Information about the schema of this output
  "schema": {
    // The version of this output, currently "preview"
    "version": "preview"
  },
  // The directory the uv.lock can be found in
  "workspace_root": "/workspace",
  // Information about the environment, available when an environment exists or `--sync` is used
  "environment": {
    // The absolute path to the environment root
    "root": "/workspace/.venv",
    // Information about the Python interpreter in the environment
    "python": {
      // The absolute path to the Python executable
      "path": "/workspace/.venv/bin/python",
      // The full Python version
      "version": "3.12.12",
      // The Python implementation name
      "implementation": "cpython"
    },
    // Installed distributions, keyed by opaque node IDs
    "packages": {
      "idna==3.10@unmanaged+/workspace/.venv/lib/python3.12/site-packages/idna-3.10.dist-info": {
        "name": "idna",
        "version": "3.10",
        "path": "/workspace/.venv/lib/python3.12/site-packages/idna-3.10.dist-info",
        "editable": false
      }
    }
  },
  // Information about the script target, only present with `--script`.
  // Workspace metadata uses `workspace` and `members` below as graph entry-points instead.
  "script": {
    // The absolute path to the script
    "path": "/workspace/script.py",
    // The id of the script's node in the `resolution` map below
    "id": "script+/workspace/script.py"
  },
  // Information about the workspace target, omitted when `--script` is used.
  "workspace": {
    // The absolute path to the workspace root
    "path": "/workspace",
    // The id of the workspace's node in the `resolution` map below
    "id": "workspace+/workspace"
  },
  // Any requirements on the python version this workspace has
  //
  // `marker` fields all have this as an implicit constraint that is omitted for cleanliness
  "requires_python": ">=3.12",
  // Module owners refer to entries in `environment.packages`.
  // Matched package IDs also refer to nodes in `resolution`.
  "modules": {
    "idna": {
      "owners": [
        {
          "package_id": "idna==3.10@unmanaged+/workspace/.venv/lib/python3.12/site-packages/idna-3.10.dist-info"
        }
      ]
    }
  },
  // A list of workspace members
  "members": [
    {
      // The name of the package
      "name": "mypackage",
      // The directory that contains its pyproject.toml
      "path": "/workspace/packages/mypackage",
      // The id of this package's info in the `resolution` map below
      "id": "mypackage==0.1.0@editable+/workspace/packages/mypackage"
    },
  ],
  // A list-of-sets of workspace items that are mutually-exclusive to install,
  // presumably because they need to install different versions of the same package.
  //
  // Any attempt to install two things that belong to the same set must be rejected.
  //
  // There are 3 kinds of item:
  //
  // * Project -- "kind": "project"
  // * Extra   -- "kind": { "extra": "extraname" }
  // * Group   -- "kind": { "group": "groupname" }
  "conflicts": {
    "sets": [
      {
        "items": [
          {
            "package": "mypackage",
            "kind": { "extra": "myextra" }
            "id": "mypackage[myextra]==0.1.0@editable+/workspace/packages/mypackage",
          }
          {
            "package": "mypackage",
            "kind": { "group": "mygroup" }
            "id": "mypackage:mygroup==0.1.0@editable+/workspace/packages/mypackage",
          }
        ]
      }
    ]
  }
  // Resolved information about packages and dependencies.
  //
  // Each entry in this map is a node in the dependency graph. There are currently
  // 5 kinds of node in the dependency graph, although more are planned in the future.
  //
  // * Scripts  -- "kind": "script"
  // * Workspaces -- "kind": "workspace"
  // * Packages -- "kind": "package"
  // * Extras   -- "kind": { "extra": "extraname" }
  // * Groups   -- "kind": { "group": "groupname" }
  //
  // Package nodes contain most of the metadata, while other nodes are mostly just a list
  // of dependencies. The different kinds of node are included like this to encourage correct
  // analysis of the graph. For instance, a node for `mypackage[someextra]` always depends on
  // `mypackage`, while `mypackage:somegroup` does not (because dependency-groups are just a
  // list of packages you might want to install while working on `mypackage`). Sugars like
  // `mypackage[extra1, extra2]` are decomposed into separate dependencies on `mypackage[extra1]`
  // and `mypackage[extra2]`.
  //
  // The ids used here are human-readable but should be handled as opaque (the nodes contain
  // the same information in a more convenient form).
  "resolution": {

    // The script node is present when metadata was requested with `--script`. Its dependencies
    // are the direct requirements declared by the script.
    "script+/workspace/script.py": {
      "kind": "script",
      "path": "/workspace/script.py",
      "dependencies": [
        {
          "id": "iniconfig==2.0.0@registry+https://pypi.org/simple"
        }
      ]
    },

    // The workspace node owns metadata defined directly on the workspace root.
    "workspace+/workspace": {
      "kind": "workspace",
      "path": "/workspace",
      "dependencies": [],
      "dependency_groups": [
        {
          "name": "dev",
          "id": "workspace+/workspace:dev"
        }
      ]
    },

    // This node is a dependency group defined on the non-package workspace root.
    "workspace+/workspace:dev": {
      "kind": { "group": "dev" },
      "path": "/workspace",
      "dependencies": [
        {
          "id": "iniconfig==2.0.0@registry+https://pypi.org/simple"
        }
      ]
    },

    // This node is a workspace member
    "mypackage==0.1.0@editable+/workspace/packages/mypackage": {
      // The name of the package
      "name": "mypackage",
      // The version of the package (this may be missing, as source trees do not need versions)
      "version": "0.1.0",
      // The source of the package, in this case it's an editable whose path relative to the
      // `workspace_root` is `./packages/mypackage`
      "source": {
        "editable": "/workspace/packages/mypackage"
      },
      // The kind of the node, in this case "package" (see the docs on `resolution` above for details)
      "kind": "package",
      // The dependencies that must be installed to also install this node into an environment
      "dependencies": [
        {
          // The id of the node to lookup for details
          "id": "iniconfig==2.0.0@registry+https://pypi.org/simple"
          "marker": "marker": "sys_platform == 'linux'"
        }
      ],
      // The extras that this package defines
      "optional_dependencies": [
        {
          "name": "myextra",
          "id": "mypackage[myextra]==0.1.0@editable+/workspace/packages/mypackage"
        }
      ],
      // The dependency groups this package defines
      "dependency_groups": [
        {
          "name": "mygroup",
          "id": "mypackage:mygroup==0.1.0@editable+/workspace/packages/mypackage"
        }
      ]
    },

    // This node is an extra on a workspace member
    "mypackage[myextra]==0.1.0@editable+/workspace/packages/mypackage": {
      // These fields will match the package node above
      "name": "mypackage",
      "version": "0.1.0",
      "source": {
        "editable": "/workspace/packages/mypackage"
      },
      // But these two will differ from the package node above
      "kind": { "extra": "myextra" },
      "dependencies": [
        {
          "id": "mypackage==0.1.0@editable+/workspace/packages/mypackage"
        }
        {
          "id": "anyio==2.0.0@registry+https://pypi.org/simple"
        }
      ]
    },

    // This node is a dependency-group on a workspace member
    "mypackage:mygroup==0.1.0@editable+/workspace/packages/mypackage": {
      // These fields will match the package node above
      "name": "mypackage",
      "version": "0.1.0",
      "source": {
        "editable": "/workspace/packages/mypackage"
      },
      // But these two will differ from the package node above
      "kind": { "extra": "myextra" },
      "dependencies": [
        {
          "id": "anyio==1.0.0@registry+https://pypi.org/simple"
        }
      ]
    },

    // This node is a package on pypi
    "iniconfig==2.0.0@registry+https://pypi.org/simple": {
      "name": "iniconfig",
      "version": "2.0.0",
      // registry sources look like this
      "source": {
        "registry": {
          "url": "https://pypi.org/simple"
        }
      },
      "kind": "package",
      "dependencies": [],
      // Details on the package's source distribution
      "sdist": {
        // May alternatively be `path`
        "url": "https://files.pythonhosted.org/packages/d7/4b/cbd8e699e64a6f16ca3a8220661b5f83792b3017d0f79807cb8708d33913/iniconfig-2.0.0.tar.gz",
        "hashes": {
          "sha256": "2d91e135bf72d31a410b17c16da610a82cb55f6b0477d1a902134b24a455b8b3"
        },
        "size": 4646,
        "upload_time": "2023-01-07T11:08:11.254Z"
      },
      // The wheels we found for this package
      "wheels": [
        {
          // May alternatively be `path`
          "url": "https://files.pythonhosted.org/packages/ef/a6/62565a6e1cf69e10f5727360368e451d4b7f58beeac6173dc9db836a5b46/iniconfig-2.0.0-py3-none-any.whl",
          "hashes": {
            "sha256": "b6a85871a79d2e3b22d2d1b94ac2824226a63c6b741c88f7ae975f18b6778374"
          },
          "size": 5892,
          "upload_time": "2023-01-07T11:08:09.864Z",
          // Parsing this name is how you know what platform a wheel supports
          "filename": "iniconfig-2.0.0-py3-none-any.whl"
        }
      ]
    }

    // ...and so on
    "anyio==1.0.0@registry+https://pypi.org/simple": { ... }
    "anyio==2.0.0@registry+https://pypi.org/simple": { ... }
  }
}
```
