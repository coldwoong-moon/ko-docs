<!-- 원문: https://docs.python.org/3.15/howto/remote_debugging.html | Python 3.15.3 | 라이선스: PSF-2.0 / 0BSD(코드 예제) | 번역 상태: 완료 -->

# 원격 디버깅 연결 프로토콜

이 프로토콜을 사용하면 외부 도구가 실행 중인 CPython 프로세스에 연결하여 파이썬 코드를 원격으로 실행할 수 있습니다.

플랫폼에 따라 다른 파이썬 프로세스에 연결하려면 추가 권한이나 구성이 필요할 수 있습니다.

## 원격 디버깅 비활성화하기

원격 디버깅 지원을 비활성화하려면 다음 중 하나를 사용하세요:

- 인터프리터를 시작하기 전에 [`PYTHON_DISABLE_REMOTE_DEBUG`](../using/cmdline.md#envvar-PYTHON_DISABLE_REMOTE_DEBUG) 환경 변수를 `1`로 설정합니다.
- [`-X disable-remote-debug`](../using/cmdline.md#cmdoption-X) 명령 줄 옵션을 사용합니다.
- [`--without-remote-debug`](../using/configure.md#cmdoption-without-remote-debug) 빌드 플래그로 파이썬을 컴파일합니다.

# 권한 요구 사항

원격 디버깅을 위해 실행 중인 파이썬 프로세스에 연결하려면 대부분의 플랫폼에서 특별한 구성이 필요합니다. 구체적인 요구 사항과 문제 해결 단계는 운영 체제에 따라 다릅니다:

리눅스

일반적으로 자신의 프로세스는 디버깅할 수 있지만, 이를 비활성화할 수 있는 몇 가지 흔한 구성이 있습니다. 일부 리눅스 배포판은 시스템 강화의 한 형태로 “Yama”라고도 하는 **ptrace 제한**을 활성화합니다. 최신 버전의 `setpriv` 명령(2025년 6월에 릴리스된 util-linux 2.41)을 사용하면 프로세스별로 ptrace 제한을 완화할 수 있습니다:

> `setpriv --ptracer any python3`

(이것은 *디버깅되는* 프로세스에 구성됩니다.) 다음을 사용하여 재부팅할 때까지 모든 프로세스에 대한 ptrace 제한을 끌 수도 있습니다:

> `echo 0 | sudo tee /proc/sys/kernel/yama/ptrace_scope`

이는 일반적으로 `/etc/sysctl.d`에서 영구적으로 구성할 수도 있습니다.

참고

`ptrace_scope`를 비활성화하면 시스템 강화 수준이 낮아지므로 보안 요구 수준이 낮은 환경에서만 수행해야 합니다.

보안 필터 때문에 `ptrace` 시스템 호출이 비활성화되었을 수도 있습니다. 특히 이는 일부 컨테이너 소프트웨어의 이전 버전에서 흔했습니다. Docker 19.03 이상(2019년 릴리스)과 containerd 1.6.7 이상(2022년 릴리스)은 리눅스 커널 4.8 이상에서 실행할 때 컨테이너 내에서 `ptrace` 시스템 호출의 사용을 자동으로 허용합니다. 이러한 버전으로 업그레이드할 수 없으면, `--security-opt seccomp=unconfined`와 같은 옵션으로 컨테이너를 만들어 해당 컨테이너의 시스템 호출 보안 필터를 비활성화할 수 있습니다. 이는 컨테이너의 격리를 약화시키므로 보안 요구 수준이 낮은 환경에서만 수행해야 합니다.

*자신이 소유하지 않은* 프로세스를 추적해야 한다면 슈퍼유저 액세스나 그에 상응하는 권한이 필요합니다. 이는 보안 자격 증명을 변경한 프로세스(예를 들어 set-user-ID나 set-group-ID 프로세스)에도 적용됩니다 (파이썬에서는 드문 일이지만). `sudo -E`로 디버깅 명령을 실행해 보세요.

참고

`CAP_SYS_PTRACE` 권능(capability)은 자신의 프로세스뿐만 아니라 *모든* 프로세스를 디버깅할 수 있게 한다는 점에서 슈퍼유저 액세스와 동등합니다. 인터넷에서 ptrace 제한이나 시스템 호출 필터를 우회하기 위해 이를 사용하라는 조언을 볼 수 있습니다. 이는 `sudo`와 마찬가지로 실제로 작동할 수 있지만, 디버깅 프로세스에 필요한 것보다 훨씬 많은 액세스를 부여하므로 보안 요구 수준이 낮은 환경에서만 수행해야 합니다.

마지막으로, 프로세스는 한 번에 하나의 추적기만 가질 수 있음에 유의하세요. `strace`, `gdb` 등으로 이미 파이썬 프로세스에 연결했으면, 동시에 원격 디버깅을 사용할 수 없습니다. (슈퍼유저 액세스로도 이 제한을 우회할 수 없습니다.)

macOS

기본적으로 macOS는 다른 프로세스를 디버깅하는 기능을 비활성화합니다.

파이썬 바이너리에 디버깅을 허용하는 **인타이틀먼트(entitlement)**가 포함된 **애드혹 코드 서명(ad-hoc code signature)**을 부여하여, 디버깅될 수 있도록 바이너리를 수정할 수 있습니다. (애드혹 “서명”은 실제 암호학적 서명이 없고 인증서나 Apple 개발자 프로그램 멤버십 같은 다른 어떤 것도 필요하지 않은 구성일 뿐입니다.)

다음 명령은 필요한 인타이틀먼트가 있는 `get-task-allow.plist` 파일을 만들고 이를 파이썬 바이너리에 추가합니다:

```sh
echo '{"com.apple.security.get-task-allow": true}' | plutil -convert xml1 -o get-task-allow.plist -
codesign --sign - --entitlements get-task-allow.plist path/to/bin/python3
```

여기서 `path/to/bin/python3`은 파이썬 바이너리의 경로이며, 예를 들어 `which python3`을 실행하거나 파이썬 REPL에서 `sys._base_executable`을 평가하여 찾을 수 있습니다. (이 지침은 파이썬의 비 프레임워크 빌드를 위한 것입니다. 프레임워크 빌드는 다르게 구성해야 할 수 있습니다.)

그러면 해당 바이너리로 시작한 자신의 파이썬 프로세스를 디버깅할 수 있어야 합니다.

또는 리눅스와 마찬가지로, `sudo` 같은 슈퍼유저 권한이 있는 프로세스는 이 검사의 대상이 아니며 시스템에 있는 모든 사용자의 프로세스를 디버깅할 수 있습니다 (시스템 무결성 보호(System Integrity Protection)로 인해 OS 제공 명령과 같은 특정 바이너리에 대한 추가 검사가 있기는 합니다).

Windows

다른 프로세스에 연결하려면 일반적으로 디버깅 도구를 관리자 권한으로 실행해야 합니다. 명령 프롬프트나 터미널을 관리자 권한으로 시작하세요.

`SeDebugPrivilege` 권한이 활성화되어 있지 않으면, 관리자 권한이 있어도 일부 프로세스에 여전히 액세스하지 못할 수 있습니다.

파일이나 폴더 액세스 문제를 해결하려면 보안 권한을 조정하세요:

> 1. 파일이나 폴더를 마우스 오른쪽 버튼으로 클릭하고 **속성(Properties)**을 선택합니다.
> 2. **보안(Security)** 탭으로 이동하여 액세스 권한이 있는 사용자와 그룹을 봅니다.
> 3. 권한을 수정하려면 **편집(Edit)**을 클릭합니다.
> 4. 자신의 사용자 계정을 선택합니다.
> 5. **사용 권한(Permissions)**에서 필요에 따라 **읽기(Read)**나 **모든 권한(Full control)**을 선택합니다.
> 6. **적용(Apply)**을 클릭한 다음 **확인(OK)**을 클릭하여 확인합니다.

참고

계속하기 전에 모든 [권한 요구 사항](#permission-requirements)를 충족했는지 확인하세요.

이 절에서는 외부 도구가 실행 중인 CPython 프로세스 내에 파이썬 스크립트를 주입하고 실행할 수 있게 하는 저수준 프로토콜을 설명합니다.

이 메커니즘은 원격 파이썬 프로세스에 `.py` 파일을 실행하도록 지시하는 [`sys.remote_exec()`](../library/sys.md#sys.remote_exec "sys.remote_exec") 함수의 기반을 이룹니다. 그러나 이 절에서는 해당 함수의 사용법을 설명하지 않습니다. 대신 대상 파이썬 프로세스의 `pid`와 실행할 파이썬 소스 파일의 경로를 입력으로 받는 하부 프로토콜에 대한 자세한 설명을 제공합니다. 이 정보는 프로그래밍 언어와 관계없이 프로토콜을 독립적으로 재구현할 수 있도록 지원합니다.

경고

주입된 스크립트의 실행은 인터프리터가 안전한 평가 지점에 도달하는지에 달려 있습니다. 결과적으로 대상 프로세스의 런타임 상태에 따라 실행이 지연될 수 있습니다.

일단 주입되면, 스크립트는 다음에 안전한 평가 지점에 도달할 때 대상 프로세스 내의 인터프리터에 의해 실행됩니다. 이 접근 방식은 실행 중인 파이썬 응용 프로그램의 동작이나 구조를 수정하지 않고 원격 실행 기능을 가능하게 합니다.

이어지는 절에서는 메모리에서 인터프리터 구조체를 찾고, 내부 필드에 안전하게 액세스하고, 코드 실행을 트리거하는 기법을 포함하여 프로토콜을 단계별로 설명합니다. 해당하는 경우 플랫폼별 차이를 언급하며, 각 연산을 명확히 하기 위한 예제 구현이 포함되어 있습니다.

# PyRuntime 구조체 찾기

CPython은 외부 도구가 런타임에 `PyRuntime` 구조체를 찾는 데 도움이 되도록 이를 전용 바이너리 섹션에 배치합니다. 이 섹션의 이름과 형식은 플랫폼에 따라 다릅니다. 예를 들어 ELF 시스템에서는 `.PyRuntime`이 사용되고, macOS에서는 `__DATA,__PyRuntime`이 사용됩니다. 도구는 디스크에 있는 바이너리를 검사하여 이 구조체의 오프셋을 찾을 수 있습니다.

`PyRuntime` 구조체는 CPython의 전역 인터프리터 상태를 포함하며, 인터프리터 리스트, 스레드 상태 및 디버거 지원 필드를 포함한 다른 내부 데이터에 대한 액세스를 제공합니다.

원격 파이썬 프로세스로 작업하려면, 디버거는 먼저 대상 프로세스에서 `PyRuntime` 구조체의 메모리 주소를 찾아야 합니다. 이 주소는 운영 체제가 바이너리를 로드한 위치에 따라 달라지므로 하드 코딩하거나 심볼 이름에서 계산할 수 없습니다.

`PyRuntime`을 찾는 방법은 플랫폼에 따라 다르지만, 일반적인 단계는 같습니다:

1. 대상 프로세스에서 파이썬 바이너리나 공유 라이브러리가 로드된 베이스 주소를 찾습니다.
2. 디스크에 있는 바이너리를 사용하여 `.PyRuntime` 섹션의 오프셋을 찾습니다.
3. 베이스 주소에 섹션 오프셋을 더하여 메모리에서의 주소를 계산합니다.

아래 절에서는 지원되는 각 플랫폼에서 이를 수행하는 방법을 설명하고 예제 코드를 포함합니다.

리눅스 (ELF)

리눅스에서 `PyRuntime` 구조체를 찾으려면:

1. 프로세스의 메모리 맵(예를 들어 `/proc/<pid>/maps`)을 읽어 파이썬 실행 파일이나 `libpython`이 로드된 주소를 찾습니다.
2. 바이너리의 ELF 섹션 헤더를 구문 분석하여 `.PyRuntime` 섹션의 오프셋을 얻습니다.
3. 해당 오프셋을 1단계의 베이스 주소에 더하여 `PyRuntime`의 메모리 주소를 얻습니다.

다음은 예제 구현입니다:

```python
def find_py_runtime_linux(pid: int) -> int:
    # Step 1: Try to find the Python executable in memory
    binary_path, base_address = find_mapped_binary(
        pid, name_contains="python"
    )

    # Step 2: Fallback to shared library if executable is not found
    if binary_path is None:
        binary_path, base_address = find_mapped_binary(
            pid, name_contains="libpython"
        )

    # Step 3: Parse ELF headers to get .PyRuntime section offset
    section_offset = parse_elf_section_offset(
        binary_path, ".PyRuntime"
    )

    # Step 4: Compute PyRuntime address in memory
    return base_address + section_offset
```

리눅스 시스템에서 다른 프로세스의 메모리를 읽는 데는 두 가지 주요 접근 방식이 있습니다. 첫 번째는 `/proc` 파일 시스템을 통하는 것으로, 구체적으로는 프로세스 메모리에 대한 직접 액세스를 제공하는 `/proc/[pid]/mem`에서 읽는 것입니다. 이를 위해서는 대상 프로세스와 같은 사용자이거나 루트 액세스 권한이 있는 등 적절한 권한이 필요합니다. 두 번째 접근 방식은 프로세스 간에 메모리를 복사하는 더 효율적인 방법을 제공하는 `process_vm_readv()` 시스템 호출을 사용하는 것입니다. ptrace의 `PTRACE_PEEKTEXT` 연산도 메모리를 읽는 데 사용할 수 있지만, 한 번에 한 워드만 읽고 추적기 프로세스와 추적 대상 프로세스 사이에 여러 번의 컨텍스트 전환이 필요하므로 훨씬 느립니다.

ELF 섹션을 구문 분석하는 과정에는 디스크에 있는 바이너리 파일에서 ELF 파일 형식 구조체를 읽고 해석하는 작업이 포함됩니다. ELF 헤더에는 섹션 헤더 테이블에 대한 포인터가 있습니다. 각 섹션 헤더에는 이름(별도의 문자열 테이블에 저장됩니다), 오프셋 및 크기를 포함한 섹션에 대한 메타 데이터가 있습니다. .PyRuntime과 같은 특정 섹션을 찾으려면 이러한 헤더를 순회하며 섹션 이름과 일치하는지 확인해야 합니다. 그러면 섹션 헤더는 파일에서 해당 섹션이 존재하는 오프셋을 제공하며, 이를 사용하여 바이너리가 메모리에 로드될 때의 런타임 주소를 계산할 수 있습니다.

ELF 파일 형식에 대한 자세한 내용은 [ELF 명세](https://en.wikipedia.org/wiki/Executable_and_Linkable_Format)에서 읽을 수 있습니다.

macOS (Mach-O)

macOS에서 `PyRuntime` 구조체를 찾으려면:

1. `task_for_pid()`를 호출하여 대상 프로세스의 `mach_port_t` 태스크 포트를 얻습니다. 이 핸들은 `mach_vm_read_overwrite`와 `mach_vm_region` 같은 API를 사용하여 메모리를 읽는 데 필요합니다.
2. 메모리 영역을 스캔하여 파이썬 실행 파일이나 `libpython`을 포함하는 영역을 찾습니다.
3. 디스크에서 바이너리 파일을 로드하고 Mach-O 헤더를 구문 분석하여 `__DATA` 세그먼트에서 `PyRuntime`이라는 섹션을 찾습니다. macOS에서는 심볼 이름에 자동으로 밑줄 접두사가 붙으므로 `PyRuntime` 심볼은 심볼 테이블에 `_PyRuntime`으로 나타나지만, 섹션 이름은 영향을 받지 않습니다.

다음은 예제 구현입니다:

```python
def find_py_runtime_macos(pid: int) -> int:
    # Step 1: Get access to the process's memory
    handle = get_memory_access_handle(pid)

    # Step 2: Try to find the Python executable in memory
    binary_path, base_address = find_mapped_binary(
        handle, name_contains="python"
    )

    # Step 3: Fallback to libpython if the executable is not found
    if binary_path is None:
        binary_path, base_address = find_mapped_binary(
            handle, name_contains="libpython"
        )

    # Step 4: Parse Mach-O headers to get __DATA,__PyRuntime section offset
    section_offset = parse_macho_section_offset(
        binary_path, "__DATA", "__PyRuntime"
    )

    # Step 5: Compute the PyRuntime address in memory
    return base_address + section_offset
```

macOS에서 다른 프로세스의 메모리에 액세스하려면 Mach-O 전용 API와 파일 형식을 사용해야 합니다. 첫 번째 단계는 `task_for_pid()`를 통해 `task_port` 핸들을 얻는 것인데, 이는 대상 프로세스의 메모리 공간에 대한 액세스를 제공합니다. 이 핸들은 `mach_vm_read_overwrite()` 같은 API를 통한 메모리 연산을 가능하게 합니다.

`mach_vm_region()`을 사용하여 가상 메모리 공간을 스캔함으로써 프로세스 메모리를 검사할 수 있으며, `proc_regionfilename()`은 각 메모리 영역에 어떤 바이너리 파일이 로드되었는지 식별하는 데 도움이 됩니다. 파이썬 바이너리나 라이브러리를 찾으면, Mach-O 헤더를 구문 분석하여 `PyRuntime` 구조체를 찾아야 합니다.

Mach-O 형식은 코드와 데이터를 세그먼트와 섹션으로 구성합니다. `PyRuntime` 구조체는 `__DATA` 세그먼트 내의 `__PyRuntime`이라는 섹션에 있습니다. 실제 런타임 주소를 계산하려면 바이너리의 베이스 주소 역할을 하는 `__TEXT` 세그먼트를 찾은 다음, 대상 섹션이 포함된 `__DATA` 세그먼트를 찾아야 합니다. 최종 주소는 베이스 주소와 Mach-O 헤더의 적절한 섹션 오프셋을 결합하여 계산합니다.

macOS에서 다른 프로세스의 메모리에 액세스하려면 일반적으로 높은 권한, 즉 루트 액세스나 디버깅 프로세스에 부여된 특별한 보안 인타이틀먼트가 필요하다는 점에 유의하세요.

윈도우 (PE)

윈도우에서 `PyRuntime` 구조체를 찾으려면:

1. ToolHelp API를 사용하여 대상 프로세스에 로드된 모든 모듈을 열거합니다. 이는 [CreateToolhelp32Snapshot](https://learn.microsoft.com/en-us/windows/win32/api/tlhelp32/nf-tlhelp32-createtoolhelp32snapshot), [Module32First](https://learn.microsoft.com/en-us/windows/win32/api/tlhelp32/nf-tlhelp32-module32first) 및 [Module32Next](https://learn.microsoft.com/en-us/windows/win32/api/tlhelp32/nf-tlhelp32-module32next) 같은 함수를 사용하여 수행합니다.
2. `python.exe`나 `pythonXY.dll`에 해당하는 모듈을 식별하고(여기서 `X`와 `Y`는 파이썬 버전의 주 버전 번호와 부 버전 번호입니다) 그 베이스 주소를 기록합니다.
3. `PyRuntim` 섹션을 찾습니다. PE 형식의 섹션 이름은 8자로 제한되므로(`IMAGE_SIZEOF_SHORT_NAME`으로 정의됩니다), 원래 이름 `PyRuntime`이 잘립니다. 이 섹션에 `PyRuntime` 구조체가 포함되어 있습니다.
4. 섹션의 상대 가상 주소(RVA)를 조회하여 모듈의 베이스 주소에 더합니다.

다음은 예제 구현입니다:

```python
def find_py_runtime_windows(pid: int) -> int:
    # Step 1: Try to find the Python executable in memory
    binary_path, base_address = find_loaded_module(
        pid, name_contains="python"
    )

    # Step 2: Fallback to shared pythonXY.dll if the executable is not
    # found
    if binary_path is None:
        binary_path, base_address = find_loaded_module(
            pid, name_contains="python3"
        )

    # Step 3: Parse PE section headers to get the RVA of the PyRuntime
    # section. The section name appears as "PyRuntim" due to the
    # 8-character limit defined by the PE format (IMAGE_SIZEOF_SHORT_NAME).
    section_rva = parse_pe_section_offset(binary_path, "PyRuntim")

    # Step 4: Compute PyRuntime address in memory
    return base_address + section_rva
```

윈도우에서 다른 프로세스의 메모리에 액세스하려면, `CreateToolhelp32Snapshot()`과 `Module32First()/Module32Next()` 같은 윈도우 API 함수를 사용하여 로드된 모듈을 열거해야 합니다. `OpenProcess()` 함수는 대상 프로세스의 메모리 공간에 액세스하는 핸들을 제공하여, `ReadProcessMemory()`를 통한 메모리 연산을 가능하게 합니다.

로드된 모듈을 열거하여 파이썬 바이너리나 DLL을 찾음으로써 프로세스 메모리를 검사할 수 있습니다. 찾으면 PE 헤더를 구문 분석하여 `PyRuntime` 구조체를 찾아야 합니다.

PE 형식은 코드와 데이터를 섹션으로 구성합니다. `PyRuntime` 구조체는 “PyRuntim”이라는 섹션에 있습니다 (PE의 8자 이름 제한 때문에 “PyRuntime”에서 잘린 것입니다). 실제 런타임 주소를 계산하려면 모듈 항목에서 모듈의 베이스 주소를 찾은 다음, PE 헤더에서 대상 섹션을 찾아야 합니다. 최종 주소는 베이스 주소와 PE 섹션 헤더에 있는 섹션의 가상 주소를 결합하여 계산합니다.

윈도우에서 다른 프로세스의 메모리에 액세스하려면 일반적으로 적절한 권한, 즉 관리자 액세스나 디버깅 프로세스에 부여된 `SeDebugPrivilege` 권한이 필요하다는 점에 유의하세요.

# _Py_DebugOffsets 읽기

`PyRuntime` 구조체의 주소가 결정되면, 다음 단계는 `PyRuntime` 블록의 시작 부분에 있는 `_Py_DebugOffsets` 구조체를 읽는 것입니다.

이 구조체는 인터프리터와 스레드 상태 메모리를 안전하게 읽는 데 필요한 버전별 필드 오프셋을 제공합니다. 이러한 오프셋은 CPython 버전마다 다르므로, 사용하기 전에 호환되는지 확인해야 합니다.

디버그 오프셋을 읽고 확인하려면 다음 단계를 따르세요:

1. 대상 프로세스에서 `PyRuntime` 주소부터 `_Py_DebugOffsets` 구조체와 같은 바이트 수만큼 메모리를 읽습니다. 이 구조체는 `PyRuntime` 메모리 블록의 맨 처음에 있습니다. 그 레이아웃은 CPython의 내부 헤더에 정의되어 있으며, 주어진 부 버전 내에서는 같게 유지되지만 주 버전에서는 변경될 수 있습니다.
2. 구조체에 유효한 데이터가 포함되어 있는지 확인합니다:

   - `cookie` 필드는 예상되는 디버그 마커와 일치해야 합니다.
   - `version` 필드는 디버거가 사용하는 파이썬 인터프리터의 버전과 일치해야 합니다.
   - 디버거나 대상 프로세스 중 하나가 사전 릴리스 버전(예를 들어 알파, 베타 또는 릴리스 후보)을 사용하는 경우, 버전이 정확히 일치해야 합니다.
   - `free_threaded` 필드는 디버거와 대상 프로세스에서 같은 값이어야 합니다.
3. 구조체가 유효하면 구조체에 포함된 오프셋을 사용하여 메모리에서 필드를 찾을 수 있습니다. 검사 중 하나라도 실패하면, 디버거는 잘못된 형식으로 메모리를 읽지 않도록 연산을 중지해야 합니다.

다음은 `_Py_DebugOffsets`를 읽고 확인하는 예제 구현입니다:

```python
def read_debug_offsets(pid: int, py_runtime_addr: int) -> DebugOffsets:
    # Step 1: Read memory from the target process at the PyRuntime address
    data = read_process_memory(
        pid, address=py_runtime_addr, size=DEBUG_OFFSETS_SIZE
    )

    # Step 2: Deserialize the raw bytes into a _Py_DebugOffsets structure
    debug_offsets = parse_debug_offsets(data)

    # Step 3: Validate the contents of the structure
    if debug_offsets.cookie != EXPECTED_COOKIE:
        raise RuntimeError("Invalid or missing debug cookie")
    if debug_offsets.version != LOCAL_PYTHON_VERSION:
        raise RuntimeError(
            "Mismatch between caller and target Python versions"
        )
    if debug_offsets.free_threaded != LOCAL_FREE_THREADED:
        raise RuntimeError("Mismatch in free-threaded configuration")

    return debug_offsets
```

경고

**프로세스 일시 중단 권장**

경쟁 조건을 피하고 메모리 일관성을 보장하려면, 내부 인터프리터 상태를 읽거나 쓰는 연산을 수행하기 전에 대상 프로세스를 일시 중단하는 것이 강력히 권장됩니다. 파이썬 런타임은 정상 실행 중에 스레드를 만들거나 파괴하는 것과 같이 인터프리터 데이터 구조를 동시에 변경할 수 있습니다. 이로 인해 유효하지 않은 메모리 읽기나 쓰기가 발생할 수 있습니다.

디버거는 `ptrace`로 프로세스에 연결하거나 `SIGSTOP` 시그널을 보내서 실행을 일시 중단할 수 있습니다. 디버거 측 메모리 연산이 완료된 후에만 실행을 재개해야 합니다.

참고

프로파일러나 샘플링 기반 디버거와 같은 일부 도구는 일시 중단 없이 실행 중인 프로세스에서 작동할 수 있습니다. 이러한 경우 도구는 부분적으로 갱신되었거나 일관성이 없는 메모리를 처리하도록 명시적으로 설계되어야 합니다. 대부분의 디버거 구현에서는 프로세스를 일시 중단하는 것이 여전히 가장 안전하고 견고한 접근 방식입니다.

# 인터프리터와 스레드 상태 찾기

원격 파이썬 프로세스에 코드를 주입하고 실행하기 전에, 디버거는 실행을 예약할 스레드를 선택해야 합니다. 이는 원격 코드 주입을 수행하는 데 사용되는 제어 필드가 `PyThreadState` 객체에 내장된 `_PyRemoteDebuggerSupport` 구조체에 있기 때문에 필요합니다. 디버거는 주입된 스크립트의 실행을 요청하기 위해 이러한 필드를 수정합니다.

`PyThreadState` 구조체는 파이썬 인터프리터 내에서 실행되는 스레드를 나타냅니다. 이 구조체는 스레드의 평가 컨텍스트를 유지하고 디버거 조정에 필요한 필드를 포함합니다. 따라서 유효한 `PyThreadState`를 찾는 것은 원격으로 실행을 트리거하기 위한 핵심 전제 조건입니다.

스레드는 일반적으로 역할이나 ID에 따라 선택됩니다. 대부분의 경우 메인 스레드가 사용되지만, 일부 도구는 네이티브 스레드 ID로 특정 스레드를 대상으로 할 수 있습니다. 대상 스레드가 선택되면, 디버거는 메모리에서 인터프리터 구조체와 연관된 스레드 상태 구조체를 모두 찾아야 합니다.

관련 내부 구조체는 다음과 같이 정의됩니다:

- `PyInterpreterState`는 격리된 파이썬 인터프리터 인스턴스를 나타냅니다. 각 인터프리터는 자체적인 임포트된 모듈 집합, 내장 상태 및 스레드 상태 리스트를 유지합니다. 대부분의 파이썬 응용 프로그램은 단일 인터프리터를 사용하지만, CPython은 같은 프로세스에서 여러 인터프리터를 지원합니다.
- `PyThreadState`는 인터프리터 내에서 실행되는 스레드를 나타냅니다. 실행 상태와 디버거가 사용하는 제어 필드를 포함합니다.

스레드를 찾으려면:

1. 오프셋 `runtime_state.interpreters_head`를 사용하여 `PyRuntime` 구조체에서 첫 번째 인터프리터의 주소를 얻습니다. 이는 활성 인터프리터의 연결 리스트에 대한 진입점입니다.
2. 오프셋 `interpreter_state.threads_main`을 사용하여 선택한 인터프리터와 연관된 메인 스레드 상태에 액세스합니다. 이는 일반적으로 대상으로 삼기에 가장 신뢰할 수 있는 스레드입니다.
3. 선택적으로, 오프셋 `interpreter_state.threads_head`를 사용하여 모든 스레드 상태의 연결 리스트를 이터레이트합니다. 각 `PyThreadState` 구조체에는 `native_thread_id` 필드가 있으며, 이를 대상 스레드 ID와 비교하여 특정 스레드를 찾을 수 있습니다.
4. 유효한 `PyThreadState`를 찾으면, 그 주소를 디버거 제어 필드 쓰기와 실행 예약 같은 프로토콜의 이후 단계에서 사용할 수 있습니다.

다음은 메인 스레드 상태를 찾는 예제 구현입니다:

```python
def find_main_thread_state(
    pid: int, py_runtime_addr: int, debug_offsets: DebugOffsets,
) -> int:
    # Step 1: Read interpreters_head from PyRuntime
    interp_head_ptr = (
        py_runtime_addr + debug_offsets.runtime_state.interpreters_head
    )
    interp_addr = read_pointer(pid, interp_head_ptr)
    if interp_addr == 0:
        raise RuntimeError("No interpreter found in the target process")

    # Step 2: Read the threads_main pointer from the interpreter
    threads_main_ptr = (
        interp_addr + debug_offsets.interpreter_state.threads_main
    )
    thread_state_addr = read_pointer(pid, threads_main_ptr)
    if thread_state_addr == 0:
        raise RuntimeError("Main thread state is not available")

    return thread_state_addr
```

다음 예는 네이티브 스레드 ID로 스레드를 찾는 방법을 보여줍니다:

```python
def find_thread_by_id(
    pid: int,
    interp_addr: int,
    debug_offsets: DebugOffsets,
    target_tid: int,
) -> int:
    # Start at threads_head and walk the linked list
    thread_ptr = read_pointer(
        pid,
        interp_addr + debug_offsets.interpreter_state.threads_head
    )

    while thread_ptr:
        native_tid_ptr = (
            thread_ptr + debug_offsets.thread_state.native_thread_id
        )
        native_tid = read_int(pid, native_tid_ptr)
        if native_tid == target_tid:
            return thread_ptr
        thread_ptr = read_pointer(
            pid,
            thread_ptr + debug_offsets.thread_state.next
        )

    raise RuntimeError("Thread with the given ID was not found")
```

유효한 스레드 상태를 찾으면, 디버거는 다음 절에서 설명하는 대로 제어 필드를 수정하고 실행을 예약하는 단계로 진행할 수 있습니다.

# 제어 정보 쓰기

유효한 `PyThreadState` 구조체가 식별되면, 디버거는 그 안의 제어 필드를 수정하여 지정된 파이썬 스크립트의 실행을 예약할 수 있습니다. 인터프리터는 이러한 제어 필드를 주기적으로 확인하며, 올바르게 설정되면 평가 루프의 안전한 지점에서 원격 코드의 실행을 트리거합니다.

각 `PyThreadState`에는 디버거와 인터프리터 간의 통신에 사용되는 `_PyRemoteDebuggerSupport` 구조체가 있습니다. 해당 필드의 위치는 `_Py_DebugOffsets` 구조체에 의해 정의되며 다음을 포함합니다:

- `debugger_script_path`: 파이썬 소스 파일(`.py`)의 전체 경로를 담는 고정 크기 버퍼. 실행이 트리거될 때 대상 프로세스가 이 파일에 액세스하고 읽을 수 있어야 합니다.
- `debugger_pending_call`: 정수 플래그. 이를 `1`로 설정하면 스크립트를 실행할 준비가 되었음을 인터프리터에 알립니다.
- `eval_breaker`: 실행 중에 인터프리터가 확인하는 필드. 이 필드의 비트 5(`_PY_EVAL_PLEASE_STOP_BIT`, 값 `1U << 5`)를 설정하면 인터프리터가 일시 중지하고 디버거 활동을 확인합니다.

주입을 완료하려면 디버거는 다음 단계를 수행해야 합니다:

1. 전체 스크립트 경로를 `debugger_script_path` 버퍼에 씁니다.
2. `debugger_pending_call`을 `1`로 설정합니다.
3. `eval_breaker`의 현재 값을 읽고, 비트 5(`_PY_EVAL_PLEASE_STOP_BIT`)를 설정한 다음, 갱신된 값을 다시 씁니다. 이는 인터프리터에 디버거 활동을 확인하도록 신호를 보냅니다.

다음은 예제 구현입니다:

```python
def inject_script(
    pid: int,
    thread_state_addr: int,
    debug_offsets: DebugOffsets,
    script_path: str
) -> None:
    # Compute the base offset of _PyRemoteDebuggerSupport
    support_base = (
        thread_state_addr +
        debug_offsets.debugger_support.remote_debugger_support
    )

    # Step 1: Write the script path into debugger_script_path
    script_path_ptr = (
        support_base +
        debug_offsets.debugger_support.debugger_script_path
    )
    write_string(pid, script_path_ptr, script_path)

    # Step 2: Set debugger_pending_call to 1
    pending_ptr = (
        support_base +
        debug_offsets.debugger_support.debugger_pending_call
    )
    write_int(pid, pending_ptr, 1)

    # Step 3: Set _PY_EVAL_PLEASE_STOP_BIT (bit 5, value 1 << 5) in
    # eval_breaker
    eval_breaker_ptr = (
        thread_state_addr +
        debug_offsets.debugger_support.eval_breaker
    )
    breaker = read_int(pid, eval_breaker_ptr)
    breaker |= (1 << 5)
    write_int(pid, eval_breaker_ptr, breaker)
```

이러한 필드가 설정되면 디버거는 (일시 중단되었던 경우) 프로세스를 재개할 수 있습니다. 인터프리터는 다음 안전한 평가 지점에서 요청을 처리하고, 디스크에서 스크립트를 로드하여 실행합니다.

실행 중에 스크립트 파일이 계속 존재하고 대상 프로세스가 액세스할 수 있도록 하는 것은 디버거의 책임입니다.

참고

스크립트 실행은 비동기적입니다. 주입 직후에 스크립트 파일을 삭제할 수 없습니다. 디버거는 주입된 스크립트가 관찰 가능한 효과를 낼 때까지 기다렸다가 파일을 제거해야 합니다. 이 효과는 스크립트가 무엇을 하도록 설계되었는지에 따라 다릅니다. 예를 들어 디버거는 원격 프로세스가 소켓에 다시 연결할 때까지 기다렸다가 스크립트를 제거할 수 있습니다. 이러한 효과가 관찰되면 파일이 더는 필요하지 않다고 가정해도 안전합니다.

# 요약

원격 프로세스에 파이썬 스크립트를 주입하고 실행하려면:

1. 대상 프로세스의 메모리에서 `PyRuntime` 구조체를 찾습니다.
2. `PyRuntime`의 시작 부분에 있는 `_Py_DebugOffsets` 구조체를 읽고 유효성을 검사합니다.
3. 오프셋을 사용하여 유효한 `PyThreadState`를 찾습니다.
4. 파이썬 스크립트의 경로를 `debugger_script_path`에 씁니다.
5. `debugger_pending_call` 플래그를 `1`로 설정합니다.
6. `eval_breaker` 필드에서 `_PY_EVAL_PLEASE_STOP_BIT`를 설정합니다.
7. (일시 중단된 경우) 프로세스를 재개합니다. 스크립트는 다음 안전한 평가 지점에서 실행됩니다.

# 보안과 위협 모델

원격 디버깅 프로토콜은 GDB와 LLDB 같은 네이티브 디버거가 사용하는 것과 같은 운영 체제 기본 요소에 의존합니다. 프로세스에 연결하려면 해당 디버거가 요구하는 것과 **같은 권한**이 필요합니다. 예를 들어 리눅스에서는 `ptrace` / Yama LSM, macOS에서는 `task_for_pid`, 윈도우에서는 `SeDebugPrivilege`입니다. 파이썬은 새로운 권한 상승 경로를 도입하지 않습니다; 공격자가 프로세스에 연결하는 데 필요한 권한을 이미 가지고 있다면, 마찬가지로 GDB를 사용하여 메모리를 읽거나 코드를 주입할 수 있습니다.

다음 원칙은 이 기능에서 무엇이 보안 취약점으로 간주되고 무엇이 그렇지 않은지를 정의합니다:

**연결에는 OS 수준 권한이 필요합니다**
  지원되는 모든 플랫폼에서 운영 체제는 프로세스 간 메모리 액세스를 권한 검사(`CAP_SYS_PTRACE`, 루트 또는 관리자 권한)로 통제합니다. 이러한 권한을 이미 얻은 후에만 문제가 나타남을 보여주는 보고는, OS 보안 경계를 이미 넘은 것이므로 CPython의 취약점이 **아닙니다**.

**침해된 프로세스를 읽을 때 발생하는 충돌이나 메모리 에러는 취약점이 아닙니다**
  대상 프로세스에서 내부 인터프리터 상태를 읽는 도구는 해당 메모리가 올바른 형식이라고 신뢰해야 합니다. 대상 프로세스가 손상되었거나 공격자가 제어하는 경우, 디버거나 프로파일러가 충돌하거나, 쓰레기 출력을 생성하거나, 예측할 수 없게 동작할 수 있습니다. 이는 모든 `ptrace` 기반 디버거가 감수하는 것과 같은 위험입니다. 이 범주의 버그(손상된 상태를 읽어서 발생하는 버퍼 오버플로, 세그멘테이션 오류 또는 정의되지 않은 동작)는 보안 문제로 취급되지 **않지만**, 견고성을 개선하는 수정은 환영합니다.

**대상 프로세스의 취약점은 범위에 포함되지 않습니다**
  디버깅되는 파이썬 프로세스가 이미 침해되었다면, 공격자는 이미 해당 프로세스에서의 실행을 제어하고 있습니다. 그 시작점에서 추가적인 영향을 보여주는 것은 원격 디버깅 프로토콜의 취약점에 해당하지 않습니다.

## `PYTHON_DISABLE_REMOTE_DEBUG`를 사용해야 하는 경우

환경 변수 [`PYTHON_DISABLE_REMOTE_DEBUG`](../using/cmdline.md#envvar-PYTHON_DISABLE_REMOTE_DEBUG)(및 동등한 [`-X disable-remote-debug`](../using/cmdline.md#cmdoption-X) 플래그)를 사용하면 운영자가 **심층 방어(defence-in-depth)** 조치로 프로토콜의 프로세스 내 부분을 비활성화할 수 있습니다. 이는 OS 수준 권한 검사가 이미 권한 없는 액세스를 방지하더라도, 프로세스의 디버깅이나 프로파일링이 예상되지 않고 공격 표면을 줄이는 것이 우선순위인 강화되거나 샌드박스 처리된 배포 환경에서 유용할 수 있습니다.

이 변수를 설정해도 다른 OS 수준 디버깅 인터페이스(`ptrace`, `/proc`, `task_for_pid` 등)에는 영향을 주지 **않으며**, 이들은 자체 권한 모델에 따라 계속 사용할 수 있습니다.
