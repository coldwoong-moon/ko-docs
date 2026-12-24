<!-- 원문: https://pip.pypa.io/en/stable/reference/installation-report.html | pip 26.3.1 | 라이선스: MIT | 번역 상태: 완료 -->

# 설치 보고서

버전 22.2에 추가.

버전 23.0에서 변경: `version`이 `1`로 올라가고 형식이 안정적인 것으로 선언되었습니다.

pip install 명령의 `--report` 옵션은 설치한 항목(또는 `--dry-run` 옵션과 함께 사용한 경우 설치했을 항목)에 대한 상세한 JSON 보고서를 생성합니다.

참고

사용 사례를 고려할 때 다음을 염두에 두세요.

- `--report` 옵션은 (다른 사용 사례와 더불어) 요구 사항 잠금 도구를 구현하는 데 사용할 수 있지만, 이 형식 자체는 잠금 파일 형식으로 의도된 것이 *아닙니다*.
- pip이 `install`, `download`, `wheel` 명령의 입력으로 설치 보고서를 받게 할 계획은 없습니다.
- `--report` 옵션과 이 형식은 pip이 지원하는 기능이지만, PyPA 상호 운용성 표준은 *아니며*, 따라서 그 발전은 PyPA 표준화 절차가 아니라 pip의 절차를 따릅니다.

## 명세

보고서는 다음 속성을 가진 JSON 객체입니다.

- `version`: 문자열 `1`. 필수 필드를 제거하거나 기존 필드의 의미나 데이터 타입을 변경하는 등 하위 호환되지 않는 변경이 도입되는 경우에만 바뀝니다. 하위 호환되지 않는 변경은 사용 중단 주기나 기능 플래그 같은 일반적인 pip 절차에 따라 도입됩니다. 도구는 해당 버전을 지원하는지 이 필드를 확인해야 합니다.
- `pip_version`: 보고서를 생성하는 데 사용한 pip의 버전 문자열.
- `install`: 설치되는(또는 설치될) 배포 패키지를 나타내는 [`InstallationReportItem`](#installationreportitem)의 배열.
- `environment`: 설치 보고서가 생성된 환경을 설명하는 객체. 자세한 내용은 [PEP 508 환경 마커](https://peps.python.org/pep-0508/#environment-markers)를 참고하세요. 값은 문자열 타입입니다.

`InstallationReportItem`은 설치되는(또는 설치될) 배포 패키지를 설명하는 객체로, 다음 속성을 가집니다.

- `metadata`: 배포판의 메타데이터를 [PEP 566 변환](https://www.python.org/dev/peps/pep-0566/#json-compatible-metadata)에 따라 JSON 객체로 변환한 것.
- `is_direct`: 요구 사항이 직접 URL 참조로 제공되었거나 직접 URL 참조로 제약된 경우 `true`. 이름과 버전 지정자로 제공된 경우 `false`.
- `is_yanked`: 요구 사항이 인덱스에서 철회(yank)되었지만 [PEP 592](https://peps.python.org/pep-0592/#installers)에 따라 pip이 여전히 선택한 경우 `true`.
- `download_info`: 설치를 위해 내려받은(또는 내려받을) 아티팩트에 대한 정보로, [직접 URL 데이터 구조](https://packaging.python.org/en/latest/specifications/direct-url-data-structure/)를 사용합니다. `is_direct`가 `true`이면 이 필드는 [`direct_url.json`](https://packaging.python.org/en/latest/specifications/direct-url) 메타데이터와 같고, 그렇지 않으면 인덱스나 `--find-links`에서 얻은 아티팩트의 URL을 나타냅니다.

  참고

  소스 아카이브의 경우, 요구 사항이 휠 캐시에서 설치되었고 내려받은 아티팩트의 원본 URL을 기록하지 않는 이전 pip 버전이 그 캐시 항목을 만들었다면 `download_info.archive_info.hashes`가 없을 수 있습니다.
- `requested`: 명령줄 인자로 직접, 또는 요구 사항 파일을 통해 간접적으로 사용자가 요구 사항을 명시적으로 제공한 경우 `true`. 다른 요구 사항의 의존성으로 설치된 경우 `false`.
- `requested_extras`: 사용자가 요청한 extras. 이 필드는 `requested` 필드가 true일 때만 있습니다.

## 예시

다음 명령은

```console
pip install \
  --ignore-installed --dry-run --quiet \
  --report - \
  "pydantic>=1.9" git+https://github.com/pypa/packaging@main
```

다음과 비슷한 출력을 생성합니다(간결함을 위해 메타데이터는 축약함).

```json
{
  "version": "1",
  "pip_version": "22.2",
  "install": [
    {
      "download_info": {
        "url": "https://files.pythonhosted.org/packages/a4/0c/fbaa7319dcb5eecd3484686eb5a5c5702a6445adb566f01aee6de3369bc4/pydantic-1.9.1-cp310-cp310-manylinux_2_17_x86_64.manylinux2014_x86_64.whl",
        "archive_info": {
          "hashes": {
            "sha256": "18f3e912f9ad1bdec27fb06b8198a2ccc32f201e24174cec1b3424dda605a310"
          }
        }
      },
      "is_direct": false,
      "is_yanked": false,
      "requested": true,
      "metadata": {
        "name": "pydantic",
        "version": "1.9.1",
        "requires_dist": [
          "typing-extensions (>=3.7.4.3)",
          "dataclasses (>=0.6) ; python_version < \"3.7\"",
          "python-dotenv (>=0.10.4) ; extra == 'dotenv'",
          "email-validator (>=1.0.3) ; extra == 'email'"
        ],
        "requires_python": ">=3.6.1",
        "provides_extra": [
          "dotenv",
          "email"
        ]
      }
    },
    {
      "download_info": {
        "url": "https://github.com/pypa/packaging",
        "vcs_info": {
          "vcs": "git",
          "requested_revision": "main",
          "commit_id": "4f42225e91a0be634625c09e84dd29ea82b85e27"
        }
      },
      "is_direct": true,
      "is_yanked": false,
      "requested": true,
      "metadata": {
        "name": "packaging",
        "version": "21.4.dev0",
        "requires_dist": [
          "pyparsing (!=3.0.5,>=2.0.2)"
        ],
        "requires_python": ">=3.7"
      }
    },
    {
      "download_info": {
        "url": "https://files.pythonhosted.org/packages/6c/10/a7d0fa5baea8fe7b50f448ab742f26f52b80bfca85ac2be9d35cdd9a3246/pyparsing-3.0.9-py3-none-any.whl",
        "archive_info": {
          "hashes": {
            "sha256": "5026bae9a10eeaefb61dab2f09052b9f4307d44aee4eda64b309723d8d206bbc"
          }
        }
      },
      "is_direct": false,
      "requested": false,
      "metadata": {
        "name": "pyparsing",
        "version": "3.0.9",
        "requires_dist": [
          "railroad-diagrams ; extra == \"diagrams\"",
          "jinja2 ; extra == \"diagrams\""
        ],
        "requires_python": ">=3.6.8"
      }
    },
    {
      "download_info": {
        "url": "https://files.pythonhosted.org/packages/75/e1/932e06004039dd670c9d5e1df0cd606bf46e29a28e65d5bb28e894ea29c9/typing_extensions-4.2.0-py3-none-any.whl",
        "archive_info": {
          "hashes": {
            "sha256": "6657594ee297170d19f67d55c05852a874e7eb634f4f753dbd667855e07c1708"
          }
        }
      },
      "is_direct": false,
      "requested": false,
      "metadata": {
        "name": "typing_extensions",
        "version": "4.2.0",
        "requires_python": ">=3.7"
      }
    }
  ],
  "environment": {
    "implementation_name": "cpython",
    "implementation_version": "3.10.5",
    "os_name": "posix",
    "platform_machine": "x86_64",
    "platform_release": "5.13-generic",
    "platform_system": "Linux",
    "platform_version": "...",
    "python_full_version": "3.10.5",
    "platform_python_implementation": "CPython",
    "python_version": "3.10",
    "sys_platform": "linux"
  }
}
```
