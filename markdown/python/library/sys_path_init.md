<!-- 원문: https://docs.python.org/3.15/library/sys_path_init.html | Python 3.15.3 | 라이선스: PSF-2.0 / 0BSD(코드 예제) | 번역 상태: 완료 -->

# [`sys.path`](sys.md#sys.path "sys.path") 모듈 검색 경로의 초기화

모듈 검색 경로는 파이썬이 시작할 때 초기화됩니다. 이 모듈 검색 경로는 [`sys.path`](sys.md#sys.path "sys.path")에서 액세스할 수 있습니다.

모듈 검색 경로의 첫 번째 항목은 입력 스크립트가 있으면 그 스크립트가 있는 디렉터리입니다. 그렇지 않으면, 첫 번째 항목은 현재 디렉터리입니다. 대화형 셸, [`-c`](../using/cmdline.md#cmdoption-c) 명령 또는 [`-m`](../using/cmdline.md#cmdoption-m) 모듈을 실행할 때가 이에 해당합니다.

[`PYTHONPATH`](../using/cmdline.md#envvar-PYTHONPATH) 환경 변수는 검색 경로에 디렉터리를 추가하는 데 자주 사용됩니다. 이 환경 변수가 발견되면 그 내용이 모듈 검색 경로에 추가됩니다.

참고

[`PYTHONPATH`](../using/cmdline.md#envvar-PYTHONPATH)는 설치된 모든 파이썬 버전/환경에 영향을 줍니다. 셸 프로파일이나 전역 환경 변수에 이것을 설정할 때는 주의하세요. [`site`](site.md#module-site "site: Module responsible for site-specific configuration.") 모듈은 아래에 언급된 것처럼 더 세밀한 기법을 제공합니다.

다음으로 추가되는 항목은 표준 파이썬 모듈과 이 모듈들이 의존하는 모든 [확장 모듈](../glossary.md#term-extension-module)을 포함하는 디렉터리입니다. 확장 모듈은 윈도우에서는 `.pyd` 파일이고 다른 플랫폼에서는 `.so` 파일입니다. 플랫폼 독립적인 파이썬 모듈이 있는 디렉터리를 `prefix`라고 합니다. 확장 모듈이 있는 디렉터리를 `exec_prefix`라고 합니다.

[`PYTHONHOME`](../using/cmdline.md#envvar-PYTHONHOME) 환경 변수를 사용하여 `prefix`와 `exec_prefix` 위치를 설정할 수 있습니다. 그렇지 않으면 이 디렉터리들은 파이썬 실행 파일을 시작점으로 사용한 다음 다양한 ‘랜드마크’ 파일과 디렉터리를 찾아서 발견합니다. 모든 심볼릭 링크를 따라가므로 실제 파이썬 실행 파일 위치가 검색 시작점으로 사용된다는 점에 유의하세요. 파이썬 실행 파일 위치를 `home`이라고 합니다.

`home`이 결정되면, 먼저 `pythonmajorversionminorversion.zip` (`python311.zip`)을 찾아 `prefix` 디렉터리를 찾습니다. 윈도우에서는 zip 아카이브를 `home`에서 검색하고, 유닉스에서는 아카이브가 `lib`에 있을 것으로 기대합니다. 아카이브가 존재하지 않더라도 기대하는 zip 아카이브 위치가 모듈 검색 경로에 추가된다는 점에 유의하세요. 아카이브를 찾지 못하면, 윈도우의 파이썬은 `Lib\os.py`를 찾아 `prefix` 검색을 계속합니다. 유닉스의 파이썬은 `lib/pythonmajorversion.minorversion/os.py` (`lib/python3.11/os.py`)를 찾습니다. 윈도우에서는 `prefix`와 `exec_prefix`가 같지만, 다른 플랫폼에서는 `lib/pythonmajorversion.minorversion/lib-dynload` (`lib/python3.11/lib-dynload`)를 검색하여 `exec_prefix`의 기준점으로 사용합니다. 일부 플랫폼에서는 `lib`가 `lib64`나 다른 값일 수 있습니다. [`sys.platlibdir`](sys.md#sys.platlibdir "sys.platlibdir")과 [`PYTHONPLATLIBDIR`](../using/cmdline.md#envvar-PYTHONPLATLIBDIR)을 참조하세요.

발견되면, `prefix`와 `exec_prefix`는 각각 [`sys.base_prefix`](sys.md#sys.base_prefix "sys.base_prefix")와 [`sys.base_exec_prefix`](sys.md#sys.base_exec_prefix "sys.base_exec_prefix")에서 사용할 수 있습니다.

[`PYTHONHOME`](../using/cmdline.md#envvar-PYTHONHOME)이 설정되지 않았고, `pyvenv.cfg` 파일이 메인 실행 파일과 같은 곳이나 그 부모 디렉터리에서 발견되면, [`sys.prefix`](sys.md#sys.prefix "sys.prefix")와 [`sys.exec_prefix`](sys.md#sys.exec_prefix "sys.exec_prefix")는 `pyvenv.cfg`를 포함하는 디렉터리로 설정됩니다. 그렇지 않으면 각각 [`sys.base_prefix`](sys.md#sys.base_prefix "sys.base_prefix")및 [`sys.base_exec_prefix`](sys.md#sys.base_exec_prefix "sys.base_exec_prefix")와 같은 값으로 설정됩니다. 이것은 [가상 환경](#sys-path-init-virtual-environments)에서 사용됩니다.

마지막으로, [`site`](site.md#module-site "site: Module responsible for site-specific configuration.") 모듈이 처리되고 `site-packages` 디렉터리들이 모듈 검색 경로에 추가됩니다. [`PYTHONUSERBASE`](../using/cmdline.md#envvar-PYTHONUSERBASE) 환경 변수는 사용자 site-packages를 어디에서 검색할지를 제어하고, [`PYTHONNOUSERSITE`](../using/cmdline.md#envvar-PYTHONNOUSERSITE) 환경 변수는 사용자 site-packages의 검색을 완전히 막습니다. 검색 경로를 사용자 정의하는 일반적인 방법은 `site` 모듈 설명서에 설명된 대로 [`sitecustomize`](site.md#module-sitecustomize "sitecustomize")나 [`usercustomize`](site.md#module-usercustomize "usercustomize") 모듈을 만드는 것입니다.

참고

명령 줄 옵션 [`-E`](../using/cmdline.md#cmdoption-E), [`-P`](../using/cmdline.md#cmdoption-P), [`-I`](../using/cmdline.md#cmdoption-I), [`-S`](../using/cmdline.md#cmdoption-S) 및 [`-s`](../using/cmdline.md#cmdoption-s)는 경로 계산에 추가로 영향을 줍니다. 자세한 내용은 해당 설명서를 참조하세요.

버전 3.14에서 변경: 이제 경로 초기화 중에 [`sys.prefix`](sys.md#sys.prefix "sys.prefix")와 [`sys.exec_prefix`](sys.md#sys.exec_prefix "sys.exec_prefix")가 `pyvenv.cfg` 디렉터리로 설정됩니다. 이전에는 [`site`](site.md#module-site "site: Module responsible for site-specific configuration.")가 이 작업을 수행했으므로, [`-S`](../using/cmdline.md#cmdoption-S)의 영향을 받았습니다.

## 가상 환경

가상 환경은 자신의 prefix에 `pyvenv.cfg` 파일을 두는데, 이로 인해 [`sys.prefix`](sys.md#sys.prefix "sys.prefix")와 [`sys.exec_prefix`](sys.md#sys.exec_prefix "sys.exec_prefix")는 기본 설치 대신 가상 환경을 가리키게 됩니다.

기본 설치의 `prefix`와 `exec_prefix` 값은 [`sys.base_prefix`](sys.md#sys.base_prefix "sys.base_prefix")와 [`sys.base_exec_prefix`](sys.md#sys.base_exec_prefix "sys.base_exec_prefix")에서 사용할 수 있습니다.

`pyvenv.cfg`는 가상 환경을 식별하는 표식으로 사용될 뿐만 아니라, [`site`](site.md#module-site "site: Module responsible for site-specific configuration.") 초기화를 구성하는 데에도 사용될 수 있습니다. `site`의 [가상 환경 설명서](site.md#site-virtual-environments-configuration)를 참조하세요.

참고

[`PYTHONHOME`](../using/cmdline.md#envvar-PYTHONHOME)은 `pyvenv.cfg` 감지보다 우선합니다.

참고

“가상 환경”을 구현할 수 있는 다른 방법들도 있습니다. 이 설명서는 많은 가상 환경 구현이 따르는 [`venv`](venv.md#module-venv "venv: Creation of virtual environments.")와 같은 `pyvenv.cfg` 메커니즘 기반의 구현을 가리킵니다.

## _pth 파일

[`sys.path`](sys.md#sys.path "sys.path")를 완전히 재정의하려면 공유 라이브러리나 실행 파일과 같은 이름의 `._pth` 파일을 만드세요 (`python._pth`나 `python311._pth`). 공유 라이브러리 경로는 윈도우에서는 항상 알 수 있지만, 다른 플랫폼에서는 사용할 수 없을 수도 있습니다. `._pth` 파일에서 `sys.path`에 추가할 경로마다 한 줄씩 지정합니다. 공유 라이브러리 이름을 기반으로 하는 파일은 실행 파일을 기반으로 하는 파일보다 우선하므로, 원하는 경우 런타임을 로드하는 모든 프로그램에 대해 경로를 제한할 수 있습니다.

파일이 존재할 때, 모든 레지스트리와 환경 변수가 무시되고, 격리 모드(isolated mode)가 활성화되고, 파일의 한 줄이 `import site`를 지정하지 않는 한 [`site`](site.md#module-site "site: Module responsible for site-specific configuration.")를 임포트 하지 않습니다. 빈 경로와 `#`으로 시작하는 줄은 무시됩니다. 각 경로는 파일 위치에 대해 절대적이거나 상대적일 수 있습니다. `site` 이외의 임포트 문은 허용되지 않으며, 임의 코드를 지정할 수 없습니다.

`import site`가 지정될 때, `.pth` 파일(선행 밑줄 없는)은 [`site`](site.md#module-site "site: Module responsible for site-specific configuration.") 모듈에서 정상적으로 처리됨에 유의하십시오.

## 내장된(embedded) 파이썬

파이썬이 다른 응용 프로그램에 내장되어 있으면 [`Py_InitializeFromConfig()`](https://docs.python.org/3.15/c-api/interp-lifecycle.html#c.Py_InitializeFromConfig "Py_InitializeFromConfig")와 [`PyConfig`](https://docs.python.org/3.15/c-api/init_config.html#c.PyConfig "PyConfig") 구조체를 사용하여 파이썬을 초기화할 수 있습니다. 경로와 관련된 세부 사항은 [Python Path Configuration](https://docs.python.org/3.15/c-api/init_config.html#init-path-config)에 설명되어 있습니다.

더 보기

- 윈도우에 대한 자세한 참고 사항은 [모듈 찾기](../using/windows.md#windows-finding-modules).
- 유닉스 세부 사항은 [유닉스 플랫폼에서 파이썬 사용하기](../using/unix.md#using-on-unix).
