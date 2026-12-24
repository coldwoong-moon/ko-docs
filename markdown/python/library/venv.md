<!-- 원문: https://docs.python.org/3.15/library/venv.html | Python 3.15.3 | 라이선스: PSF-2.0 / 0BSD(코드 예제) | 번역 상태: 완료 -->

# `venv` — 가상 환경 생성

버전 3.3에 추가.

**소스 코드:** [Lib/venv/](https://github.com/python/cpython/tree/3.15/Lib/venv/)

---

`venv` 모듈은 각각 자신의 [`site`](site.md#module-site "site: Module responsible for site-specific configuration.") 디렉터리에 독립적인 파이썬 패키지 집합이 설치된 경량 “가상 환경”을 만드는 것을 지원합니다. 가상 환경은 가상 환경의 “베이스” 파이썬이라고 하는 기존 파이썬 설치 위에 만들어지며, 기본적으로 베이스 환경의 패키지와 격리되어서, 가상 환경에 명시적으로 설치된 것만 사용할 수 있습니다. 자세한 정보는 [가상 환경](sys_path_init.md#sys-path-init-virtual-environments)와 `site`의 [가상 환경 설명서](site.md#site-virtual-environments-configuration)를 참조하세요.

가상 환경 내에서 사용될 때, [pip](https://pypi.org/project/pip/)와 같은 일반적인 설치 도구는 명시적으로 지정하지 않아도 파이썬 패키지를 가상 환경에 설치합니다.

가상 환경은 (무엇보다도) 다음과 같습니다:

- 프로젝트(라이브러리나 응용 프로그램)를 지원하는 데 필요한 특정 파이썬 인터프리터와 소프트웨어 라이브러리 및 바이너리를 담는 데 사용됩니다. 이들은 기본적으로 다른 가상 환경의 소프트웨어와 운영 체제에 설치된 파이썬 인터프리터 및 라이브러리로부터 격리됩니다.
- 관례상 프로젝트 디렉터리에 있는 `.venv`나 `venv`라는 이름의 디렉터리에, 또는 `~/.virtualenvs`처럼 많은 가상 환경을 위한 컨테이너 디렉터리 아래에 담깁니다.
- Git과 같은 소스 제어 시스템에 체크인하지 않습니다.
- 일회용으로 간주합니다. 삭제하고 처음부터 다시 만들기가 간단해야 합니다. 환경에는 어떤 프로젝트 코드도 두지 않습니다.
- 이동하거나 복사할 수 있는 것으로 간주하지 않습니다. 대상 위치에 같은 환경을 다시 만들면 됩니다.

파이썬 가상 환경에 대한 자세한 배경 정보는 [**PEP 405**](https://peps.python.org/pep-0405/)를 참조하십시오.

더 보기

[Python Packaging User Guide: Creating and using virtual environments](https://packaging.python.org/guides/installing-using-pip-and-virtual-environments/#create-and-use-virtual-environments)

[가용성](intro.md#availability): not Android, not iOS, not WASI.

이 모듈은 [모바일 플랫폼](intro.md#mobile-availability)이나 [웹어셈블리 플랫폼](intro.md#wasm-availability)에서 지원되지 않습니다.

## 가상 환경 만들기

[가상 환경](#venv-def)은 `venv` 모듈을 실행해서 만들어집니다:

```shell
python -m venv /path/to/new/virtual/environment
```

이 명령은 (필요에 따라 부모 디렉터리를 포함해서) 대상 디렉터리를 만들고, 그 안에 명령이 실행된 파이썬 설치를 가리키는 `home` 키가 있는 `pyvenv.cfg` 파일을 둡니다. 또한 파이썬 실행 파일의 사본이나 심볼릭 링크를(플랫폼이나 환경을 만들 때 사용된 인자에 따라 적절하게) 포함하는 `bin`(윈도우에서는 `Scripts`) 하위 디렉터리를 만듭니다. 또한 `lib/pythonX.Y/site-packages` 하위 디렉터리(윈도우에서는 `Lib\site-packages`)를 만듭니다. 기존 디렉터리가 지정되면, 재사용됩니다.

버전 3.5에서 변경: 이제 가상 환경을 만들 때 `venv`를 사용하는 것이 좋습니다.

Deprecated since version 3.6, removed in version 3.8: **pyvenv**는 파이썬 3.3 및 3.4 용 가상 환경을 만드는 데 권장되는 도구였으며, 파이썬 3.5 에서 `venv`를 직접 실행하는 방식으로 대체되었습니다.

윈도우에서는, 다음과 같이 `venv` 명령을 호출하십시오:

```ps1con
PS> python -m venv C:\path\to\new\virtual\environment
```

명령에 `-h`를 사용하면 사용 가능한 옵션이 표시됩니다:

```text
usage: venv [-h] [--system-site-packages] [--symlinks | --copies] [--clear]
            [--upgrade] [--without-pip] [--prompt PROMPT] [--upgrade-deps]
            [--without-scm-ignore-files]
            ENV_DIR [ENV_DIR ...]

Creates virtual Python environments in one or more target directories.

Once an environment has been created, you may wish to activate it, e.g. by
sourcing an activate script in its bin directory.
```

**ENV_DIR**
  환경을 만들 디렉터리를 지정하는 필수 인자.

**--system-site-packages**
  가상 환경이 시스템 site-packages 디렉터리에 접근할 수 있게 합니다.

**--symlinks**
  심볼릭 링크가 플랫폼의 기본값이 아닐 때, 복사본 대신 심볼릭 링크를 사용하려고 합니다.

**--copies**
  심볼릭 링크가 플랫폼의 기본값일 때도, 심볼릭 링크 대신 복사본을 사용하려고 합니다.

**--clear**
  환경 디렉터리가 이미 있으면, 환경을 만들기 전에 그 내용을 삭제합니다.

**--upgrade**
  파이썬이 제자리에서 업그레이드되었다고 가정하고, 이 버전의 파이썬을 사용하도록 환경 디렉터리를 업그레이드합니다.

**--without-pip**
  가상 환경에 pip를 설치하거나 업그레이드하는 것을 건너뜁니다 (pip는 기본적으로 부트스트랩 됩니다).

**--prompt <PROMPT>**
  이 환경을 위한 대체 프롬프트 접두사를 제공합니다.

**--upgrade-deps**
  핵심 종속성(pip)을 PyPI에 있는 최신 버전으로 업그레이드합니다.

**--without-scm-ignore-files**
  환경 디렉터리에 SCM 무시 파일을 추가하는 것을 건너뜁니다 (Git은 기본적으로 지원됩니다).

버전 3.4에서 변경: 기본적으로 pip을 설치합니다. `--without-pip` 와 `--copies` 옵션을 추가했습니다.

버전 3.4에서 변경: 이전 버전에서는, `--clear` 나 `--upgrade` 옵션이 제공되지 않았을 때, 대상 디렉터리가 이미 존재하면 에러가 발생했습니다.

버전 3.9에서 변경: PyPI에 있는 최신으로 pip + setuptools를 업그레이드하는 `--upgrade-deps` 옵션을 추가했습니다.

버전 3.12에서 변경: `setuptools`는 더는 핵심 venv 종속성이 아닙니다.

버전 3.13에서 변경: `--without-scm-ignore-files` 옵션이 추가되었습니다.

버전 3.13에서 변경: `venv`는 이제 기본적으로 Git을 위한 `.gitignore` 파일을 만듭니다.

참고

심볼릭 링크가 윈도우에서 지원되지만, 추천하지는 않습니다. 특히 파일 탐색기에서 `python.exe`를 더블 클릭하면 심볼릭 링크를 열심히 따라가고(resolve) 가상 환경은 무시됩니다.

참고

마이크로소프트 윈도우에서는 사용자에 대한 실행 정책을 설정하여 `Activate.ps1` 스크립트를 활성화해야 할 수도 있습니다. 다음 PowerShell 명령을 실행하여 이를 수행할 수 있습니다:

```powershell
PS C:\> Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
```

자세한 정보는 [About Execution Policies](https://go.microsoft.com/fwlink/?LinkID=135170)를 참조하십시오.

만들어진 `pyvenv.cfg` 파일에는 `include-system-site-packages` 키도 포함되어 있으며, `venv`가 `--system-site-packages` 옵션으로 실행되면 `true`로 설정되고, 그렇지 않으면 `false`로 설정됩니다.

`--without-pip` 옵션을 주지 않는 한, 가상 환경으로 `pip`을 부트스트랩 하기 위해 [`ensurepip`](ensurepip.md#module-ensurepip "ensurepip: Bootstrapping the \"pip\" installer into an existing Python installation or virtual environment.")가 호출됩니다.

`venv`에 여러 경로를 지정할 수 있습니다. 이때 지정된 옵션에 따라 제공된 각 경로에서 같은 가상 환경이 만들어집니다.

## venv의 작동 방식

파이썬 인터프리터가 가상 환경에서 실행 중일 때, [`sys.prefix`](sys.md#sys.prefix "sys.prefix")와 [`sys.exec_prefix`](sys.md#sys.exec_prefix "sys.exec_prefix")는 가상 환경의 디렉터리를 가리키는 반면, [`sys.base_prefix`](sys.md#sys.base_prefix "sys.base_prefix")와 [`sys.base_exec_prefix`](sys.md#sys.base_exec_prefix "sys.base_exec_prefix")는 환경을 만드는 데 사용된 베이스 파이썬의 디렉터리를 가리킵니다. 현재 인터프리터가 가상 환경에서 실행 중인지 판단하려면 `sys.prefix != sys.base_prefix`를 확인하는 것으로 충분합니다.

가상 환경은 바이너리 디렉터리(POSIX에서는 `bin`, 윈도우에서는 `Scripts`)에 있는 스크립트를 사용해서 “활성화”할 수 있습니다. 이렇게 하면 그 디렉터리가 `PATH` 앞에 추가되므로, **python**을 실행하면 환경의 파이썬 인터프리터가 실행되고 전체 경로를 사용하지 않고도 설치된 스크립트를 실행할 수 있습니다. 활성화 스크립트를 실행하는 방법은 플랫폼에 따라 다릅니다(`<venv>`는 가상 환경이 있는 디렉터리의 경로로 바꿔야 합니다):

| 플랫폼 | 셸 | 가상 환경을 활성화하는 명령 |
| --- | --- | --- |
| POSIX | bash/zsh | `$ source <venv>/bin/activate` |
| fish | `$ source <venv>/bin/activate.fish` |
| csh/tcsh | `$ source <venv>/bin/activate.csh` |
| pwsh | `$ <venv>/bin/Activate.ps1` |
| 윈도우 | cmd.exe | `C:\> <venv>\Scripts\activate.bat` |
| PowerShell | `PS C:\> <venv>\Scripts\Activate.ps1` |

버전 3.4에 추가: **fish** 와 **csh** 활성화 스크립트.

버전 3.8에 추가: PowerShell Core 지원을 위해 POSIX에 설치된 PowerShell 활성화 스크립트.

가상 환경을 구체적으로 활성화할 *필요*는 없습니다, 파이썬을 호출할 때 그 환경의 파이썬 인터프리터를 가리키는 전체 경로를 지정하기만 하면 되기 때문입니다. 또한, 환경에 설치된 모든 스크립트는 활성화하지 않고도 실행 가능해야 합니다.

이를 위해, 가상 환경에 설치된 스크립트에는 환경의 파이썬 인터프리터를 가리키는 “셔뱅(shebang)” 줄 `#!/<path-to-venv>/bin/python`이 있습니다. 이는 `PATH`의 값과 관계없이 스크립트가 그 인터프리터로 실행됨을 뜻합니다. 윈도우에서는, [파이썬 설치 관리자](../using/windows.md#launcher)가 설치되어 있으면 “셔뱅” 줄 처리가 지원됩니다. 따라서 윈도우 탐색기 창에서 설치된 스크립트를 두 번 클릭하면, 환경이 활성화되거나 `PATH`에 있지 않아도 올바른 인터프리터로 실행되어야 합니다.

가상 환경이 활성화되면, `VIRTUAL_ENV` 환경 변수가 환경의 경로로 설정됩니다. 가상 환경을 사용하기 위해 명시적으로 활성화할 필요가 없기 때문에, `VIRTUAL_ENV`로 가상 환경이 사용 중인지를 판단할 수 없습니다.

경고

환경에 설치된 스크립트는 환경이 활성화되어 있을 것으로 기대하지 않아야 하므로, 셔뱅 줄에 환경의 인터프리터에 대한 절대 경로가 들어 있습니다. 이 때문에, 일반적인 경우 환경은 본질적으로 이식할 수 없습니다. 항상 환경을 다시 만드는 간단한 수단을 마련해 두어야 합니다 (예를 들어, 요구 사항 파일 `requirements.txt`가 있으면, 환경의 `pip`를 사용해서 `pip install -r requirements.txt`를 실행하여 환경에 필요한 모든 패키지를 설치할 수 있습니다). 어떤 이유로든 환경을 새 위치로 옮겨야 한다면, 원하는 위치에 환경을 다시 만들고 이전 위치에 있는 것을 삭제해야 합니다. 환경의 부모 디렉터리를 옮겨서 환경이 옮겨졌다면, 새 위치에서 환경을 다시 만들어야 합니다. 그렇지 않으면, 환경에 설치된 소프트웨어가 기대한 대로 작동하지 않을 수 있습니다.

셸에서 `deactivate`를 입력하여 가상 환경을 비활성화할 수 있습니다. 정확한 메커니즘은 플랫폼에 따라 다르고 내부 구현 상세입니다 (보통, 스크립트나 셸 함수가 사용됩니다).

## API

위에서 설명한 고수준 메서드는 제삼자 가상 환경 작성자가 필요에 따라 환경을 사용자 정의할 수 있는 메커니즘을 제공하는 간단한 API를 사용합니다: [`EnvBuilder`](#venv.EnvBuilder "venv.EnvBuilder") 클래스.

**class venv.EnvBuilder(*system_site_packages=False*, *clear=False*, *symlinks=False*, *upgrade=False*, *with_pip=False*, *prompt=None*, *upgrade_deps=False*, *, *scm_ignore_files=frozenset()*)**
  [`EnvBuilder`](#venv.EnvBuilder "venv.EnvBuilder") 클래스는 인스턴스를 만들 때 다음 키워드 인자를 받아들입니다:

  - *system_site_packages* – 시스템 파이썬 site-packages가 환경에서 사용 가능해야 함을 나타내는 논릿값입니다 (기본값은 `False`).
  - *clear* – 참이면, 환경을 만들기 전에, 대상 디렉터리에 존재하는 내용을 지우도록 하는 논릿값.
  - *symlinks* – 파이썬 바이너리를 복사하는 대신 심볼릭 링크하려고 시도할지를 나타내는 논릿값입니다.
  - *upgrade* – 참이면 실행 중인 파이썬으로 기존 환경을 업그레이드하도록 하는 논릿값 - 파이썬이 그 자리에서 업그레이드되었을 때 사용됩니다 (기본값은 `False`).
  - *with_pip* – 참이면 가상 환경에 pip이 설치되도록 하는 논릿값입니다. `--default-pip` 옵션과 함께 [`ensurepip`](ensurepip.md#module-ensurepip "ensurepip: Bootstrapping the \"pip\" installer into an existing Python installation or virtual environment.")를 사용합니다.
  - *prompt* – 가상 환경이 활성화된 후 사용할 문자열입니다 (기본값은 환경의 디렉터리 이름이 사용됨을 뜻하는 `None`입니다). 특수한 문자열 `"."`이 제공되면, 현재 디렉터리의 기본 이름(basename)이 프롬프트로 사용됩니다.
  - *upgrade_deps* – PyPI에서 기반 venv 모듈을 최신으로 갱신합니다
  - *scm_ignore_files*: 이터러블에 지정된 소스 제어 관리자(SCM)를 위한 무시 파일을 만듭니다. 지원 여부는 `create_{scm}_ignore_file`이라는 이름의 메서드가 있는지로 정의됩니다. 기본적으로 지원되는 유일한 값은 [`create_git_ignore_file()`](#venv.EnvBuilder.create_git_ignore_file "venv.EnvBuilder.create_git_ignore_file")을 통한 `"git"`입니다.

  버전 3.4에서 변경: `with_pip` 매개 변수 추가

  버전 3.6에서 변경: `prompt` 매개 변수 추가

  버전 3.9에서 변경: `upgrade_deps` 매개 변수 추가

  버전 3.13에서 변경: `scm_ignore_files` 매개 변수 추가

  [`EnvBuilder`](#venv.EnvBuilder "venv.EnvBuilder")는 베이스 클래스로 사용할 수 있습니다.

  **create(*env_dir*)**
    가상 환경을 담을 대상 디렉터리(절대 또는 현재 디렉터리에 대한 상대)를 지정해서 가상 환경을 만듭니다. `create` 메서드는 지정된 디렉터리에 환경을 만들거나 적절한 예외를 발생시킵니다.

    [`EnvBuilder`](#venv.EnvBuilder "venv.EnvBuilder") 클래스의 `create` 메서드는 서브 클래스가 사용자 정의할 수 있는 훅을 보여줍니다:

    ```python
    def create(self, env_dir):
        """
        디렉터리에 가상화된 파이썬 환경을 만듭니다.
        env_dir은 안에 환경을 만들 대상 디렉터리입니다.
        """
        env_dir = os.path.abspath(env_dir)
        context = self.ensure_directories(env_dir)
        self.create_configuration(context)
        self.setup_python(context)
        self.setup_scripts(context)
        self.post_setup(context)
    ```

    메서드 [`ensure_directories()`](#venv.EnvBuilder.ensure_directories "venv.EnvBuilder.ensure_directories"), [`create_configuration()`](#venv.EnvBuilder.create_configuration "venv.EnvBuilder.create_configuration"), [`setup_python()`](#venv.EnvBuilder.setup_python "venv.EnvBuilder.setup_python"), [`setup_scripts()`](#venv.EnvBuilder.setup_scripts "venv.EnvBuilder.setup_scripts") 및 [`post_setup()`](#venv.EnvBuilder.post_setup "venv.EnvBuilder.post_setup") 각각을 재정의할 수 있습니다.

  **ensure_directories(*env_dir*)**
    환경 디렉터리와 이미 존재하지 않는 필요한 모든 서브 디렉터리를 만들고, 문맥 객체를 돌려줍니다. 문맥 객체는 다른 메서드에서 사용하기 위한 어트리뷰트(가령 경로)를 담고 있을 뿐입니다. [`EnvBuilder`](#venv.EnvBuilder "venv.EnvBuilder")가 `clear=True` 인자로 만들어지면, 환경 디렉터리의 내용이 지워진 후 모든 필요한 서브 디렉터리가 재생성됩니다.

    반환된 컨텍스트 객체는 다음 어트리뷰트를 갖는 [`types.SimpleNamespace`](types.md#types.SimpleNamespace "types.SimpleNamespace")입니다:

    - `env_dir` - 가상 환경의 위치. 활성화 스크립트에서 `__VENV_DIR__`에 사용됩니다 ([`install_scripts()`](#venv.EnvBuilder.install_scripts "venv.EnvBuilder.install_scripts")를 참조하세요).
    - `env_name` - 가상 환경의 이름. 활성화 스크립트에서 `__VENV_NAME__`에 사용됩니다 ([`install_scripts()`](#venv.EnvBuilder.install_scripts "venv.EnvBuilder.install_scripts")를 참조하세요).
    - `prompt` - 활성화 스크립트가 사용할 프롬프트. 활성화 스크립트에서 `__VENV_PROMPT__`에 사용됩니다 ([`install_scripts()`](#venv.EnvBuilder.install_scripts "venv.EnvBuilder.install_scripts")를 참조하세요).
    - `executable` - 가상 환경이 사용하는 하부 파이썬 실행 파일. 가상 환경이 다른 가상 환경에서 만들어진 경우를 고려합니다.
    - `inc_path` - 가상 환경의 include 경로.
    - `lib_path` - 가상 환경의 purelib 경로.
    - `platlib_path` - 가상 환경의 platlib 경로.
    - `bin_path` - 가상 환경의 스크립트 경로.
    - `bin_name` - 가상 환경 위치를 기준으로 한 스크립트 경로의 이름. 활성화 스크립트에서 `__VENV_BIN_NAME__`에 사용됩니다 ([`install_scripts()`](#venv.EnvBuilder.install_scripts "venv.EnvBuilder.install_scripts")를 참조하세요).
    - `env_exe` - 가상 환경에 있는 파이썬 인터프리터의 이름. 활성화 스크립트에서 `__VENV_PYTHON__`에 사용됩니다 ([`install_scripts()`](#venv.EnvBuilder.install_scripts "venv.EnvBuilder.install_scripts")를 참조하세요).
    - `env_exec_cmd` - 파일 시스템 리디렉션을 고려한 파이썬 인터프리터의 이름. 가상 환경에서 파이썬을 실행하는 데 사용할 수 있습니다.

    버전 3.11에서 변경: 만들어지는 디렉터리의 경로를 구성하는 데 *venv* [sysconfig 설치 스킴](sysconfig.md#installation-paths)이 사용됩니다.

    버전 3.12에서 변경: 컨텍스트에 `lib_path` 어트리뷰트가 추가되었고, 컨텍스트 객체가 문서로 만들어졌습니다.

    버전 3.15에서 변경: 컨텍스트에 `platlib_path` 어트리뷰트가 추가되었습니다.

  **create_configuration(*context*)**
    환경에 `pyvenv.cfg` 구성 파일을 만듭니다.

  **setup_python(*context*)**
    환경에 파이썬 실행 파일의 복사본이나 심볼릭 링크를 만듭니다. POSIX 시스템에서, 특정 실행 파일 `python3.x`가 사용되면, 해당 이름의 파일이 이미 존재하지 않는 한 `python` 과 `python3` 심볼릭 링크가 해당 실행 파일을 가리키도록 만들어집니다.

  **setup_scripts(*context*)**
    플랫폼에 적합한 활성화 스크립트를 가상 환경에 설치합니다.

  **upgrade_dependencies(*context*)**
    환경에서 핵심 venv 종속성 패키지 (현재 [pip](https://pypi.org/project/pip/))를 업그레이드합니다. 이것은 환경에서 셸로 `pip` 실행 파일을 실행하여 수행됩니다.

    버전 3.9에 추가.

    버전 3.12에서 변경: [setuptools](https://pypi.org/project/setuptools/)는 더는 핵심 venv 종속성이 아닙니다.

  **post_setup(*context*)**
    제삼자 구현에서 재정의하여 가상 환경에 패키지를 사전 설치하거나 다른 생성 후 단계를 수행할 수 있는 메서드입니다.

  **install_scripts(*context*, *path*)**
    이 메서드는 가상 환경에 사용자 정의 스크립트를 설치하는 데 도움을 주는데, 서브 클래스의 [`setup_scripts()`](#venv.EnvBuilder.setup_scripts "venv.EnvBuilder.setup_scripts") 나 [`post_setup()`](#venv.EnvBuilder.post_setup "venv.EnvBuilder.post_setup")에서 호출할 수 있습니다.

    *path*는 `common`, `posix`, `nt` 서브 디렉터리를 포함해야 하는 디렉터리 경로입니다. 각 디렉터리에는 환경의 `bin` 디렉터리로 들어갈 스크립트가 들어 있습니다. `common`과 [`os.name`](os.md#os.name "os.name")에 해당하는 디렉터리의 내용은 자리 표시자의 일부 텍스트 치환 후 복사됩니다:

    - `__VENV_DIR__`은 환경 디렉터리의 절대 경로로 치환됩니다.
    - `__VENV_NAME__`은 환경 이름(환경 디렉터리의 최종 경로 세그먼트)으로 치환됩니다.
    - `__VENV_PROMPT__`는 프롬프트(괄호로 묶인 환경 이름과 그 뒤의 스페이스)로 치환됩니다
    - `__VENV_BIN_NAME__`은 bin 디렉터리의 이름(`bin` 이나 `Scripts`)으로 치환됩니다.
    - `__VENV_PYTHON__`은 환경의 실행 파일의 절대 경로로 치환됩니다.

    디렉터리는 존재하는 것이 허용됩니다 (기존 환경이 업그레이드될 때).

  **create_git_ignore_file(*context*)**
    Git 소스 제어 관리자가 디렉터리 전체를 무시하게 하는 `.gitignore` 파일을 가상 환경 안에 만듭니다.

    버전 3.13에 추가.

  버전 3.7.2에서 변경: 윈도우는 이제 실제 바이너리를 복사하는 대신 `python[w].exe`를 위한 리디렉터 스크립트를 사용합니다. 3.7.2 에서만, 소스 트리의 빌드에서 실행하지 않는 한 [`setup_python()`](#venv.EnvBuilder.setup_python "venv.EnvBuilder.setup_python")아무 작업도 수행하지 않습니다.

  버전 3.7.3에서 변경: 윈도우는 [`setup_scripts()`](#venv.EnvBuilder.setup_scripts "venv.EnvBuilder.setup_scripts") 대신 [`setup_python()`](#venv.EnvBuilder.setup_python "venv.EnvBuilder.setup_python")의 일부로 리디렉터 스크립트를 복사합니다. 이것은 3.7.2는 해당하지 않습니다. 심볼릭 링크를 사용하면, 원래 실행 파일이 링크됩니다.

모듈 수준의 편리 함수도 있습니다:

**venv.create(*env_dir*, *system_site_packages=False*, *clear=False*, *symlinks=False*, *with_pip=False*, *prompt=None*, *upgrade_deps=False*, *, *scm_ignore_files=frozenset()*)**
  주어진 키워드 인자로 [`EnvBuilder`](#venv.EnvBuilder "venv.EnvBuilder")를 만들고, *env_dir* 인자로 [`create()`](#venv.EnvBuilder.create "venv.EnvBuilder.create") 메서드를 호출합니다.

  버전 3.3에 추가.

  버전 3.4에서 변경: *with_pip* 매개 변수 추가

  버전 3.6에서 변경: *prompt* 매개 변수 추가

  버전 3.9에서 변경: *upgrade_deps* 매개 변수 추가

  버전 3.13에서 변경: *scm_ignore_files* 매개 변수 추가

## `EnvBuilder` 확장 예제

다음 스크립트는 생성된 가상 환경에 setuptools 와 pip을 설치하는 서브 클래스를 구현하여 [`EnvBuilder`](#venv.EnvBuilder "venv.EnvBuilder")를 확장하는 방법을 보여줍니다:

```python
import os
import os.path
from subprocess import Popen, PIPE
import sys
from threading import Thread
from urllib.parse import urlsplit
from urllib.request import urlretrieve
import venv

class ExtendedEnvBuilder(venv.EnvBuilder):
    """
    This builder installs setuptools and pip so that you can pip or
    easy_install other packages into the created virtual environment.

    :param nodist: If true, setuptools and pip are not installed into the
                   created virtual environment.
    :param nopip: If true, pip is not installed into the created
                  virtual environment.
    :param progress: If setuptools or pip are installed, the progress of the
                     installation can be monitored by passing a progress
                     callable. If specified, it is called with two
                     arguments: a string indicating some progress, and a
                     context indicating where the string is coming from.
                     The context argument can have one of three values:
                     'main', indicating that it is called from
                     install_script() itself, and 'stdout' and 'stderr',
                     which are obtained by reading lines from the output
                     streams of a subprocess which is used to install
                     the app.

                     If a callable is not specified, default progress
                     information is output to sys.stderr.
    """

    def __init__(self, *args, **kwargs):
        self.nodist = kwargs.pop('nodist', False)
        self.nopip = kwargs.pop('nopip', False)
        self.progress = kwargs.pop('progress', None)
        self.verbose = kwargs.pop('verbose', False)
        super().__init__(*args, **kwargs)

    def post_setup(self, context):
        """
        Set up any packages which need to be pre-installed into the
        virtual environment being created.

        :param context: The information for the virtual environment
                        creation request being processed.
        """
        os.environ['VIRTUAL_ENV'] = context.env_dir
        if not self.nodist:
            self.install_setuptools(context)
        # Can't install pip without setuptools
        if not self.nopip and not self.nodist:
            self.install_pip(context)

    def reader(self, stream, context):
        """
        Read lines from a subprocess' output stream and either pass to a progress
        callable (if specified) or write progress information to sys.stderr.
        """
        progress = self.progress
        while True:
            s = stream.readline()
            if not s:
                break
            if progress is not None:
                progress(s, context)
            else:
                if not self.verbose:
                    sys.stderr.write('.')
                else:
                    sys.stderr.write(s.decode('utf-8'))
                sys.stderr.flush()
        stream.close()

    def install_script(self, context, name, url):
        _, _, path, _, _ = urlsplit(url)
        fn = os.path.split(path)[-1]
        binpath = context.bin_path
        distpath = os.path.join(binpath, fn)
        # Download script into the virtual environment's binaries folder
        urlretrieve(url, distpath)
        progress = self.progress
        if self.verbose:
            term = '\n'
        else:
            term = ''
        if progress is not None:
            progress('Installing %s ...%s' % (name, term), 'main')
        else:
            sys.stderr.write('Installing %s ...%s' % (name, term))
            sys.stderr.flush()
        # Install in the virtual environment
        args = [context.env_exe, fn]
        p = Popen(args, stdout=PIPE, stderr=PIPE, cwd=binpath)
        t1 = Thread(target=self.reader, args=(p.stdout, 'stdout'))
        t1.start()
        t2 = Thread(target=self.reader, args=(p.stderr, 'stderr'))
        t2.start()
        p.wait()
        t1.join()
        t2.join()
        if progress is not None:
            progress('done.', 'main')
        else:
            sys.stderr.write('done.\n')
        # Clean up - no longer needed
        os.unlink(distpath)

    def install_setuptools(self, context):
        """
        Install setuptools in the virtual environment.

        :param context: The information for the virtual environment
                        creation request being processed.
        """
        url = "https://bootstrap.pypa.io/ez_setup.py"
        self.install_script(context, 'setuptools', url)
        # clear up the setuptools archive which gets downloaded
        pred = lambda o: o.startswith('setuptools-') and o.endswith('.tar.gz')
        files = filter(pred, os.listdir(context.bin_path))
        for f in files:
            f = os.path.join(context.bin_path, f)
            os.unlink(f)

    def install_pip(self, context):
        """
        Install pip in the virtual environment.

        :param context: The information for the virtual environment
                        creation request being processed.
        """
        url = 'https://bootstrap.pypa.io/get-pip.py'
        self.install_script(context, 'pip', url)

def main(args=None):
    import argparse

    parser = argparse.ArgumentParser(prog=__name__,
                                     description='Creates virtual Python '
                                                 'environments in one or '
                                                 'more target '
                                                 'directories.')
    parser.add_argument('dirs', metavar='ENV_DIR', nargs='+',
                        help='A directory in which to create the '
                             'virtual environment.')
    parser.add_argument('--no-setuptools', default=False,
                        action='store_true', dest='nodist',
                        help="Don't install setuptools or pip in the "
                             "virtual environment.")
    parser.add_argument('--no-pip', default=False,
                        action='store_true', dest='nopip',
                        help="Don't install pip in the virtual "
                             "environment.")
    parser.add_argument('--system-site-packages', default=False,
                        action='store_true', dest='system_site',
                        help='Give the virtual environment access to the '
                             'system site-packages dir.')
    if os.name == 'nt':
        use_symlinks = False
    else:
        use_symlinks = True
    parser.add_argument('--symlinks', default=use_symlinks,
                        action='store_true', dest='symlinks',
                        help='Try to use symlinks rather than copies, '
                             'when symlinks are not the default for '
                             'the platform.')
    parser.add_argument('--clear', default=False, action='store_true',
                        dest='clear', help='Delete the contents of the '
                                           'virtual environment '
                                           'directory if it already '
                                           'exists, before virtual '
                                           'environment creation.')
    parser.add_argument('--upgrade', default=False, action='store_true',
                        dest='upgrade', help='Upgrade the virtual '
                                             'environment directory to '
                                             'use this version of '
                                             'Python, assuming Python '
                                             'has been upgraded '
                                             'in-place.')
    parser.add_argument('--verbose', default=False, action='store_true',
                        dest='verbose', help='Display the output '
                                             'from the scripts which '
                                             'install setuptools and pip.')
    options = parser.parse_args(args)
    if options.upgrade and options.clear:
        raise ValueError('you cannot supply --upgrade and --clear together.')
    builder = ExtendedEnvBuilder(system_site_packages=options.system_site,
                                   clear=options.clear,
                                   symlinks=options.symlinks,
                                   upgrade=options.upgrade,
                                   nodist=options.nodist,
                                   nopip=options.nopip,
                                   verbose=options.verbose)
    for d in options.dirs:
        builder.create(d)

if __name__ == '__main__':
    rc = 1
    try:
        main()
        rc = 0
    except Exception as e:
        print('Error: %s' % e, file=sys.stderr)
    sys.exit(rc)
```

이 스크립트는 [온라인](https://gist.github.com/vsajip/4673395)에서 내려받을 수도 있습니다.
