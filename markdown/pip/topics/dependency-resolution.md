<!-- 원문: https://pip.pypa.io/en/stable/topics/dependency-resolution.html | pip 26.3.1 | 라이선스: MIT | 번역 상태: 완료 -->

# 의존성 해결

Pip은 패키지의 의존성을 판단하고 설치할 수 있습니다. 설치할 의존성의 버전을 결정하는 과정을 의존성 해결이라고 합니다. [pip install](../cli/pip_install.md#pip-install)에 [`--no-deps`](../cli/pip_download.md#cmdoption-no-deps)를 전달하면 이 동작을 비활성화할 수 있습니다.

## 작동 방식

사용자가 `pip install`을 실행하면(예: `pip install tea`), pip은 패키지의 의존성(예: `spoon`, `hot-water`, `tea-leaves` 등)과 각 의존성을 어떤 버전으로 설치해야 하는지 알아내야 합니다.

`pip install` 실행을 시작할 때 pip은 요청된 패키지의 모든 의존성 정보를 가지고 있지 않습니다. 요청된 패키지의 의존성, 그 의존성의 의존성 등을 알아내야 합니다. 의존성 해결 과정에서 pip은 패키지의 의존성을 얻는 데 사용하는 배포 파일을 내려받아야 합니다.

## 백트래킹

버전 20.3에서 변경: 이제 pip의 의존성 해결기는 백트래킹할 수 있습니다.

의존성 해결 중에 pip은 설치해야 할 패키지 버전에 대해 가정을 세우고, 나중에 이 가정이 틀리지 않았는지 확인해야 합니다. 앞서 세운 가정이 틀렸음을 발견하면 pip은 백트래킹해야 합니다. 즉 이미 수행한 작업 일부를 버리고 돌아가서 다른 경로를 선택해야 합니다.

pip은 각 다운로드를 사용자에게 명시적으로 보여주므로, 이는 pip이 같은 패키지의 여러 버전을 내려받는 것처럼 보일 수 있습니다. 이 단계에서 선택을 되돌리는 백트래킹은 예상치 못한 동작이나 버그가 아닙니다. Python 패키지의 의존성 해결이 작동하는 방식의 일부입니다.

예시

사용자가 `pip install tea`를 요청합니다. `tea` 패키지는 `hot-water`, `spoon`, `cup` 등에 대한 의존성을 선언합니다.

Pip은 먼저 `tea`의 가장 최신 버전을 선택하고 그 버전의 `tea`가 가진 의존성 목록을 가져옵니다. 그런 다음 해당 패키지에 대해 이 과정을 반복하여 `spoon`의 가장 최신 버전을 고르고, 이어서 `cup`을 고릅니다. 이제 pip은 선택한 `cup` 버전이 선택한 `spoon` 버전과 호환되지 않는다는 것을 알아차립니다. 따라서 pip은 “되돌아가서”(백트래킹하여) 다른 버전의 `cup`을 사용해 봅니다. 성공하면 (`sugar` 같은) 다음 패키지로 계속 진행합니다. 그렇지 않으면 다른 모든 패키지와 호환되는 `cup` 버전을 찾을 때까지 `cup`에 대해 계속 백트래킹합니다.

다음과 같이 보일 수 있습니다.

```console
$ pip install tea
Collecting tea
  Downloading tea-1.9.8-py2.py3-none-any.whl (346 kB)
     |████████████████████████████████| 346 kB 10.4 MB/s
Collecting spoon==2.27.0
  Downloading spoon-2.27.0-py2.py3-none-any.whl (312 kB)
     |████████████████████████████████| 312 kB 19.2 MB/s
Collecting cup>=1.6.0
  Downloading cup-3.22.0-py2.py3-none-any.whl (397 kB)
     |████████████████████████████████| 397 kB 28.2 MB/s
INFO: pip is looking at multiple versions of this package to determine
which version is compatible with other requirements.
This could take a while.
  Downloading cup-3.21.0-py2.py3-none-any.whl (395 kB)
     |████████████████████████████████| 395 kB 27.0 MB/s
  Downloading cup-3.20.0-py2.py3-none-any.whl (394 kB)
     |████████████████████████████████| 394 kB 24.4 MB/s
  Downloading cup-3.19.1-py2.py3-none-any.whl (394 kB)
     |████████████████████████████████| 394 kB 21.3 MB/s
  Downloading cup-3.19.0-py2.py3-none-any.whl (394 kB)
     |████████████████████████████████| 394 kB 26.2 MB/s
  Downloading cup-3.18.0-py2.py3-none-any.whl (393 kB)
     |████████████████████████████████| 393 kB 22.1 MB/s
  Downloading cup-3.17.0-py2.py3-none-any.whl (382 kB)
     |████████████████████████████████| 382 kB 23.8 MB/s
  Downloading cup-3.16.0-py2.py3-none-any.whl (376 kB)
     |████████████████████████████████| 376 kB 27.5 MB/s
  Downloading cup-3.15.1-py2.py3-none-any.whl (385 kB)
     |████████████████████████████████| 385 kB 30.4 MB/s
INFO: pip is looking at multiple versions of this package to determine
which version is compatible with other requirements.
This could take a while.
  Downloading cup-3.15.0-py2.py3-none-any.whl (378 kB)
     |████████████████████████████████| 378 kB 21.4 MB/s
  Downloading cup-3.14.0-py2.py3-none-any.whl (372 kB)
     |████████████████████████████████| 372 kB 21.1 MB/s
```

여러 개의 `Downloading cup-{version}` 줄은 pip이 의존성 해결 중에 내린 선택을 백트래킹하고 있음을 보여줍니다.

의존성 해결 중에 백트래킹을 시작하면 pip은 얼마나 많은 선택을 다시 고려하게 될지, 얼마나 많은 계산이 필요할지 알지 못합니다.

사용자 입장에서는 pip이 백트래킹을 시작하면 완료하는 데 오랜 시간이 걸릴 수 있다는 의미입니다. 패키지에 버전이 많은 경우 좋은 후보에 도달하는 데 많은 시간이 걸릴 수 있습니다. 걸리는 시간은 패키지 크기, pip이 시도해야 하는 버전의 수, 그 밖의 여러 요인에 따라 달라집니다.

백트래킹은 새 패키지를 설치할 때 이미 설치된 패키지가 실수로 깨질 위험을 줄이고, 그에 따라 환경이 엉망이 될 위험도 줄입니다. 이를 위해 pip은 패키지의 어떤 버전이 설치하기에 좋은 후보인지 알아내는 작업을 더 많이 해야 합니다.

## 백트래킹을 줄이는 방법

의존성 해결 중에 pip이 지나치게 백트래킹하는 상황에 대한 만능 해답은 없습니다. 하지만 pip이 백트래킹하는 정도를 줄이는 방법은 있습니다. 이러한 접근 방식은 거의 모두 어느 정도의 시행착오가 필요합니다.

### pip이 백트래킹을 완료하도록 두기

대부분의 경우 pip은 백트래킹 과정을 성공적으로 완료합니다. 완료하는 데 매우 오랜 시간이 걸릴 수 있으므로 선호하는 방법이 아닐 수도 있습니다.

하지만 pip이 호환되는 버전 집합을 찾지 못할 수도 있습니다. 이 경우 pip은 필요한 모든 조합을 시도한 후 호환되는 집합이 없다고 판단합니다.

기다리고 싶지 않다면 pip을 중단하고(Ctrl+c) 아래에 나열된 전략을 시도할 수 있습니다.

### pip이 사용하려는 버전 수 줄이기

pip이 백트래킹하는 패키지(예: 위 예시의 `cup`)에 제약을 추가하는 것이 보통 좋은 방법입니다.

다음과 같이 시도할 수 있습니다.

LinuxMacOSWindows

```console
$ python -m pip install tea "cup >= 3.13"
```

```console
$ python -m pip install tea "cup >= 3.13"
```

```doscon
C:> py -m pip install tea "cup >= 3.13"
```

이렇게 하면 시도하는 `cup` 버전의 수가 줄어들고, pip이 설치하는 데 걸리는 시간도 줄어들 수 있습니다.

추가한 제약이 잘못되었을 가능성도 있습니다. 이 경우 줄어든 검색 공간 덕분에 pip은 무엇이 충돌을 일으켰는지 더 빨리 판단하여 사용자에게 보여줄 수 있습니다. 다른 충돌 때문에 pip이 다른 패키지에 대해 백트래킹하게 될 수도 있습니다.

### 제약 파일이나 잠금 파일 사용하기

이 방법은 이전 섹션에서 한 단계 더 나아간 것입니다. 사용자는 다음을 살펴보는 방법을 알아야 합니다.

- 설치하려는 패키지
- 패키지의 릴리스 빈도와 호환성 정책
- 이전 버전의 릴리스 노트와 변경 이력

배포할 때 해당 패키지의 각 의존성에 대해 정확한 패키지와 버전 번호를 명시하는 잠금 파일을 만들 수 있습니다. [pip-tools](https://github.com/jazzband/pip-tools/)로 만들 수 있습니다.

즉, “작업”은 개발 과정에서 한 번만 수행되므로 배포 중에는 의존성 해결을 하지 않아도 됩니다.

## 의존성 충돌 다루기

이 섹션에서는 가상의 패키지(`package_coffee`, `package_tea`, `package_water`)를 사용하여 pip이 충돌을 해결하는 방법을 설명합니다.

이 섹션에서는 충돌하는 의존성 때문에 pip이 지정한 패키지를 설치할 수 없는 `ResolutionImpossible` 오류를 만난 pip 사용자에게 실용적인 제안을 제공합니다.

### 오류 메시지 이해하기

`ResolutionImpossible` 오류가 발생하면 다음과 같은 메시지를 볼 수 있습니다.

LinuxMacOSWindows

```console
$ python -m pip install package_coffee==0.44.1 package_tea==4.3.0
[regular pip output]
ERROR: Cannot install package_coffee==0.44.1 and package_tea==4.3.0 because these package versions have conflicting dependencies.

The conflict is caused by:
    package_coffee 0.44.1 depends on package_water<3.0.0,>=2.4.2
    package_tea 4.3.0 depends on package_water==2.3.1
```

```console
$ python -m pip install package_coffee==0.44.1 package_tea==4.3.0
[regular pip output]
ERROR: Cannot install package_coffee==0.44.1 and package_tea==4.3.0 because these package versions have conflicting dependencies.

The conflict is caused by:
    package_coffee 0.44.1 depends on package_water<3.0.0,>=2.4.2
    package_tea 4.3.0 depends on package_water==2.3.1
```

```doscon
C:> py -m pip install package_coffee==0.44.1 package_tea==4.3.0
[regular pip output]
ERROR: Cannot install package_coffee==0.44.1 and package_tea==4.3.0 because these package versions have conflicting dependencies.

The conflict is caused by:
    package_coffee 0.44.1 depends on package_water<3.0.0,>=2.4.2
    package_tea 4.3.0 depends on package_water==2.3.1
```

이 예시에서 pip은 요청한 패키지를 설치할 수 없습니다. 각 패키지가 같은 패키지(`package_water`)의 서로 다른 버전에 의존하기 때문입니다.

- `package_coffee` 버전 `0.44.1`은 `3.0.0` 미만이고 `2.4.2` 이상인 `package_water` 버전에 의존합니다
- `package_tea` 버전 `4.3.0`은 `package_water`의 `2.3.1` 버전에 의존합니다

참고: `package_coffee`, `package_tea`, `package_water`는 의존성 충돌을 설명하기 위해서만 사용하는 가상의 패키지입니다. 설치할 수 있는 실제 프로젝트가 아닙니다.

이러한 메시지는 흔히 이해되는 비교 연산자(예: `<` 또는 `>`)로 필요한 버전을 지정하므로 읽기 쉬운 경우도 있습니다.

하지만 Python 패키징은 패키지 버전을 지정하는 더 복잡한 방법(예: `~=` 또는 `*`)도 지원합니다.

| 연산자 | 설명 | 예시 |
| --- | --- | --- |
| `>` | 지정한 버전보다 높은 모든 버전. | `>3.1`: `3.1`보다 높은 모든 버전. |
| `<` | 지정한 버전보다 낮은 모든 버전. | `<3.1`: `3.1`보다 낮은 모든 버전. |
| `<=` | 지정한 버전 이하의 모든 버전. | `<=3.1`: `3.1` 이하의 모든 버전. |
| `>=` | 지정한 버전 이상의 모든 버전. | `>=3.1`: `3.1` 이상의 모든 버전. |
| `==` | 정확히 지정한 버전. | `==3.1`: `3.1` 버전만. |
| `!=` | 지정한 버전과 같지 않은 모든 버전. | `!=3.1`: `3.1` 이외의 모든 버전. |
| `~=` | 호환되는1 모든 버전. | `~=3.1`: `3.1`과 호환되는1 모든 버전. |
| `*` | 버전 번호의 끝에 사용하여 *모두* 를 나타낼 수 있습니다. | `==3.1.*`: `3.1`로 시작하는 모든 버전. |

1 호환되는 버전은 마지막 세그먼트만 다른 더 높은 버전입니다. `~=3.1.2`는 `>=3.1.2, ==3.1.*`와 같습니다. `~=3.1`은 `>=3.1, ==3.*`와 같습니다.

지원되는 비교 연산자의 자세한 명세는 [**PEP 440**](https://peps.python.org/pep-0440/)에서 확인할 수 있습니다.

### 가능한 해결책

오류의 해결책은 개별 사용 사례에 따라 다릅니다. 다음은 시도해 볼 만한 방법입니다.

#### 최상위 요구 사항 점검하기

첫 단계로 프로젝트를 점검하고 (예: `setup.py`나 `requirements.txt` 파일에서) 불필요하거나 오래된 요구 사항을 제거하는 것이 유용합니다. 이를 제거하면 의존성 트리의 복잡성을 크게 줄여 충돌이 발생할 여지를 줄일 수 있습니다.

#### 최상위 요구 사항 완화하기

패키지 버전을 너무 엄격하게 지정했기 때문에 pip에 설치를 요청한 패키지가 호환되지 않는 경우가 있습니다.

첫 번째 예시에서 `package_coffee`와 `package_tea`는 모두 특정 버전을 사용하도록 *고정* 되어 있습니다(`package_coffee==0.44.1 package_tea==4.3.0`).

같은 버전의 `package_water`에 의존하는 `package_coffee`와 `package_tea` 버전을 찾으려면 다음을 고려할 수 있습니다.

- 설치할 의향이 있는 패키지의 범위를 완화합니다(예: `pip install "package_coffee>0.44" "package_tea>4.0.0"`)
- 버전 지정자를 완전히 제거하여 `package_coffee`와 `package_tea`의 *아무* 버전이나 설치하도록 pip에 요청합니다(예: `pip install package_coffee package_tea`)

두 번째 경우 pip은 같은 버전의 `package_water`에 의존하는 `package_coffee`와 `package_tea` 버전을 자동으로 찾습니다. 예:

- `package_water 2.6.1`에 의존하는 `package_coffee 0.44.1`
- 마찬가지로 `package_water 2.6.1`에 의존하는 `package_tea 4.4.3`

한 패키지를 다른 패키지보다 우선하고 싶다면 더 중요한 패키지에 *만* 버전 지정자를 추가할 수 있습니다.

LinuxMacOSWindows

```console
$ python -m pip install package_coffee==0.44.1 package_tea
```

```console
$ python -m pip install package_coffee==0.44.1 package_tea
```

```doscon
C:> py -m pip install package_coffee==0.44.1 package_tea
```

결과는 다음과 같습니다.

- `package_water 2.6.1`에 의존하는 `package_coffee 0.44.1`
- *마찬가지로* `package_water 2.6.1`에 의존하는 `package_tea 4.4.3`

이제 문제를 해결했으므로 필요에 따라 호환되는 패키지 버전을 다시 고정할 수 있습니다.

#### 의존성의 요구 사항 완화하기

(위와 같이) 필요한 패키지의 버전을 완화하여 충돌을 해결할 수 없다면, 다음과 같이 *의존성* 쪽에서 문제를 해결해 볼 수 있습니다.

- 패키지 유지 관리자에게 *해당 패키지의* 의존성을 완화해 달라고 요청합니다
- 패키지를 포크하고 직접 의존성을 완화합니다

경고

패키지를 직접 포크하기로 선택하면 패키지 유지 관리자가 제공하는 지원을 *받지 않기로* 하는 것입니다. 위험은 본인이 감수해야 합니다!

#### 모든 요구 사항이 적절하지만 해결책이 없는 경우

충돌하지 않는 패키지 버전 조합을 찾는 것이 아예 불가능한 경우도 있습니다. [의존성 지옥](https://en.wikipedia.org/wiki/Dependency_hell)에 오신 것을 환영합니다.

이 상황에서는 다음을 고려할 수 있습니다.

- 프로젝트에서 허용된다면 대체 패키지를 사용합니다. 비슷한 패키지는 [Awesome Python](https://python.libhunt.com/)을 참고하세요.
- 의존성 수를 줄이도록 프로젝트를 리팩터링합니다(예: 모놀리식 코드베이스를 더 작은 조각으로 나누기).

## Resolution Too Deep 오류 처리하기

pip의 의존성 해결기가 검색 깊이를 초과하여 `ResolutionTooDeepError` 예외와 함께 종료되는 경우가 있습니다. 이는 보통 의존성 그래프가 매우 복잡하거나 평가할 패키지 버전이 너무 많을 때 발생합니다.

이 오류를 해결하려면 다음 전략을 고려하세요.

### 합리적인 하한 지정하기

의존성의 하한을 더 높게 설정하면 검색 공간이 좁아집니다. 이는 과도한 백트래킹을 유발할 수 있는 오래된 버전을 제외합니다. 예:

LinuxMacOSWindows

```console
$ python -m pip install "package_coffee>=0.44.0" "package_tea>=4.0.0"
```

```console
$ python -m pip install "package_coffee>=0.44.0" "package_tea>=4.0.0"
```

```doscon
C:> py -m pip install "package_coffee>=0.44.0" "package_tea>=4.0.0"
```

### `--upgrade` 플래그 사용하기

`--upgrade` 플래그는 pip이 이미 설치된 버전을 무시하고 요구 사항을 충족하는 최신 버전을 검색하도록 지시합니다. 이는 불필요한 해결 경로를 피하는 데 도움이 될 수 있습니다.

LinuxMacOSWindows

```console
$ python -m pip install --upgrade package_coffee package_tea
```

```console
$ python -m pip install --upgrade package_coffee package_tea
```

```doscon
C:> py -m pip install --upgrade package_coffee package_tea
```

### 제약 파일 활용하기

전이 의존성(의존성의 의존성)에 추가적인 버전 제한을 두어야 한다면 제약 파일 사용을 고려하세요. 제약 파일은 간접적으로 필요한 패키지의 버전 제한을 지정합니다. 예:

```python
# constraints.txt
indirect_dependency>=2.0.0
```

그런 다음 패키지를 설치합니다.

LinuxMacOSWindows

```console
$ python -m pip install --constraint constraints.txt package_coffee package_tea
```

```console
$ python -m pip install --constraint constraints.txt package_coffee package_tea
```

```doscon
C:> py -m pip install --constraint constraints.txt package_coffee package_tea
```

### 상한은 아껴서 사용하기

상한은 의존성 관리를 복잡하게 만들 수 있어 일반적으로 권장되지 않지만, 특정 버전이 충돌을 일으키는 것으로 알려진 경우에는 필요할 수 있습니다. 신중하게 사용하세요. 예:

LinuxMacOSWindows

```console
$ python -m pip install "package_coffee>=0.44.0,<1.0.0" "package_tea>=4.0.0"
```

```console
$ python -m pip install "package_coffee>=0.44.0,<1.0.0" "package_tea>=4.0.0"
```

```doscon
C:> py -m pip install "package_coffee>=0.44.0,<1.0.0" "package_tea>=4.0.0"
```

### ResolutionTooDeep 오류 보고하기

`ResolutionTooDeep` 오류가 발생하면 pip 팀이 테스트에 사용할 실제 사례를 얻을 수 있도록 전용 [pip 이슈](https://github.com/pypa/pip/issues/13281)에 보고해 주세요.

## 도움 받기

위의 제안이 모두 효과가 없다면 다음에서 도움을 요청하는 것이 좋습니다.

- [Python 사용자 Discourse](https://discuss.python.org/c/users/7)
- [Python 사용자 포럼](https://www.python.org/community/forums/)
- [Python 개발자 Slack 채널](https://pythondev.slack.com/)
- [Python IRC](https://www.python.org/community/irc/)
- [Stack Overflow](https://stackoverflow.com/questions/tagged/python)

도움을 요청하는 요령은 [“How do I ask a good question?”](https://stackoverflow.com/help/how-to-ask)을 참고하세요.

안타깝게도 **pip 팀은 개별 의존성 충돌 오류에 대한 지원을 제공할 수 없습니다**. 문제가 pip의 버그를 드러냈다고 생각하는 경우에 *만* [pip의 이슈 트래커](https://github.com/pypa/pip/issues)에 티켓을 열어 주세요.
