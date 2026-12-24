<!-- 원문: https://numpy.org/doc/stable/f2py/windows/index.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# F2PY와 Windows

경고

F2PY의 Windows 지원이 항상 Linux 지원과 같은 수준인 것은 아닙니다

참고

[SciPy’s documentation](https://scipy.github.io/devdocs/building/index.html#system-level-dependencies) 에는 Fortran에서도 잘 테스트된 시스템 수준 의존성에 대한 정보가 있습니다.

크게 보면 Windows에서 F2PY로 작업할 때 두 가지 문제가 있습니다.

- 활발하게 개발되는 FOSS Fortran 컴파일러가 부족하다는 점과,
- Python-C 확장을 빌드하기 위한 C 런타임 라이브러리와 관련된 링크 문제입니다.

이 절의 초점은 Windows에서 F2PY를 통해 Python용 Fortran 모듈을 네이티브로 개발하고 확장하기 위한 지침을 마련하는 것입니다.

현재 지원하는 툴체인은 다음과 같습니다.

- Mingw-w64 C/C++/Fortran 컴파일러
- Intel 컴파일러
- Clang-cl + Flang
- MSVC + Flang

## 개요

사용자 관점에서 UNIX와 가장 호환되는 Windows 개발 환경은 Linux용 Windows 하위 시스템이나 Docker를 통한 에뮬레이션입니다. 비슷한 맥락에서 VirtualBox 같은 전통적인 가상화 방법도 Windows에서 UNIX 도구를 개발하는 합리적인 방법입니다.

상용 컴파일러를 사용하는 경우를 제외하면 네이티브 Windows 지원은 대체로 제한적입니다. 그러나 2022년 기준으로 대부분의 상용 컴파일러에는 일반적인 용도로 충분한 무료 요금제가 있습니다. 또한 `f2py`가 지원하는 Fortran 언어 기능(Fortran 2003의 부분 지원)을 고려하면 더 새로운 툴체인이 필요하지 않은 경우가 많습니다. 따라서 최종 사용자를 위해 사용 순서대로 간단히 정리하면 다음과 같습니다.

**클래식 Intel 컴파일러(상용)**
  활발하게 유지 관리되지만, [F2PY와 Windows Intel Fortran](intel.md#f2py-win-intel)에서 자세히 설명하는 라이선스 제한이 적용될 수 있습니다.

  MSVC를 기반으로 네이티브 Windows 프로그램을 빌드하는 사람이 일반적인 용도로 사용하기에 적합합니다.

**MSYS2 (FOSS)**
  `mingw-w64` 프로젝트와 함께 `gfortran`과 `gcc` 툴체인을 사용해 Windows 프로그램을 네이티브로 빌드할 수 있습니다.

**Linux용 Windows 하위 시스템**
  `gfortran`을 사용한다고 가정하면 Windows 애플리케이션을 교차 컴파일하는 데 사용할 수 있지만 훨씬 더 복잡합니다.

**Conda**
  `conda`의 GNU 컴파일러 Windows 지원은 [conda-forge](https://conda-forge.org/docs/maintainer/infrastructure/#compilers-supplied-by-conda-forge) 채널이 제공합니다.

**PGI 컴파일러(상용)**
  유지 관리되지 않지만 기존 라이선스가 있다면 충분합니다. 네이티브로 동작하지만, 네이티브 Windows 지원이 없는([native Windows support](https://developer.nvidia.com/nvidia-hpc-sdk-downloads#collapseFour) 참고) Nvidia HPC SDK로 대체되었습니다.

**Cygwin (FOSS)**
  `gfortran`에도 사용할 수 있습니다. 그러나 Cygwin이 제공하는 POSIX API 호환 계층은 네이티브 Windows 프로그램을 빌드하는 것이 아니라 Windows에서 UNIX 소프트웨어를 컴파일하기 위한 것입니다. 따라서 교차 컴파일이 필요합니다.

**Intel oneAPI**
  더 새로운 Intel 컴파일러(`ifx`, `icx`)는 LLVM에 기반하며 네이티브 컴파일에 사용할 수 있습니다. 라이선스 요구 사항이 부담스러울 수 있습니다.

**클래식 Flang(FOSS)**
  PGI 컴파일러의 핵심 부분을 가져와 “클래식” 또는 레거시 버전의 Flang([legacy version of Flang](https://github.com/flang-compiler/flang))이 만들어졌습니다. 소스에서 컴파일하여 네이티브로 사용할 수 있습니다. [LLVM Flang](https://releases.llvm.org/11.0.0/tools/flang/docs/ReleaseNotes.html) 은 아직 Windows를 지원하지 않습니다(30-01-2022).

**LFortran (FOSS)**
  LLVM 기반 컴파일러 두 가지 중 하나입니다. F2PY가 지원하는 Fortran을 아직 모두 컴파일할 수는 없지만(30-01-2022), 네이티브 링크에 MSVC를 사용합니다.

## 기준 환경

이 문서에서는 다음과 같은 기본 도구를 가정합니다.

- 여기서 고려하는 IDE는 커뮤니티가 지원하는 [Microsoft Visual Studio Code](https://code.visualstudio.com/Download) 입니다
- 사용하는 터미널은 [Windows Terminal](https://www.microsoft.com/en-us/p/windows-terminal/9n0dx20hk701?activetab=pivot:overviewtab) 입니다
- 셸 환경은 [Powershell 7.x](https://docs.microsoft.com/en-us/powershell/scripting/install/installing-powershell-on-windows?view=powershell-7.1) 로 가정합니다
- **[the Microsoft Store](https://www.microsoft.com/en-us/p/python-310/9pjpw5ldxlz5) 에서 설치한 Python 3.10. 다음으로 테스트할 수 있습니다**
    `Get-Command python.exe`가 `C:\Users\$USERNAME\AppData\Local\Microsoft\WindowsApps\python.exe`로 해석됩니다
- Microsoft Visual C++(MSVC) 도구 집합

이 기준 구성을 바탕으로 다음과 같은 구성 매트릭스를 추가로 고려합니다.

지원 매트릭스. exe는 Windows 설치 프로그램을 뜻합니다

| **Fortran 컴파일러** | **C/C++ 컴파일러** | **출처** |
| --- | --- | --- |
| Intel Fortran | MSVC / ICC | exe |
| GFortran | MSVC | MSYS2/exe |
| GFortran | GCC | WSL |
| 클래식 Flang | MSVC | 소스 / Conda |
| Anaconda GFortran | Anaconda GCC | exe |

이러한 매트릭스가 필요한 핵심 문제를 이해하는 데에는 [Pauli Virtanen’s in-depth post on wheels with Fortran for Windows](https://pav.iki.fi/blog/2017-10-08/pywingfortran.html#building-python-wheels-with-fortran-for-windows) 가 훌륭한 자료입니다. 애플리케이션 바이너리 인터페이스(ABI)에 대한 재미있는 설명은 [JeanHeyd Meneide](https://thephd.dev/binary-banshees-digital-demons-abi-c-c++-help-me-god-please) 의 글에서 볼 수 있습니다.

## PowerShell과 MSVC

MSVC는 Visual Studio 번들을 통해 설치하거나, `Desktop development with C++` 설정으로 더 가벼운(권장) [Build Tools for Visual Studio](https://visualstudio.microsoft.com/downloads/#build-tools-for-visual-studio-2019) 를 통해 설치합니다.

참고

약 2GB를 내려받고 다시 시작해야 하므로 상당한 시간이 걸릴 수 있습니다.

결과로 만들어진 환경은 일반 명령 프롬프트([standard command prompt](https://docs.microsoft.com/en-us/cpp/build/building-on-the-command-line?view=msvc-160#developer_command_file_locations))에서 사용할 수 있습니다. 그러나 [profile in Windows Terminal](https://techcommunity.microsoft.com/t5/microsoft-365-pnp-blog/add-developer-powershell-and-developer-command-prompt-for-visual/ba-p/2243078) 과 함께 [developer powershell](https://docs.microsoft.com/en-us/visualstudio/ide/reference/command-prompt-powershell?view=vs-2019) 을 사용하는 편이 더 쾌적합니다. 이를 위해서는 Windows Terminal을 설정하는 데 사용하는 JSON 파일의 `profiles->list` 부분에 다음 블록을 추가하면 됩니다(`Settings->Open JSON file` 참고).

```json
{
"name": "Developer PowerShell for VS 2019",
"commandline": "powershell.exe -noe -c \"$vsPath = (Join-Path ${env:ProgramFiles(x86)} -ChildPath 'Microsoft Visual Studio\\2019\\BuildTools'); Import-Module (Join-Path $vsPath 'Common7\\Tools\\Microsoft.VisualStudio.DevShell.dll'); Enter-VsDevShell -VsInstallPath $vsPath -SkipAutomaticLocation\"",
"icon": "ms-appx:///ProfileIcons/{61c54bbd-c2c6-5271-96e7-009a87ff44bf}.png"
}
```

이제 컴파일러 툴체인을 다음과 같이 테스트할 수 있습니다.

```powershell
 # New Windows Developer Powershell instance / tab
 # or
 $vsPath = (Join-Path ${env:ProgramFiles(x86)} -ChildPath 'Microsoft Visual Studio\\2019\\BuildTools');
 Import-Module (Join-Path $vsPath 'Common7\\Tools\\Microsoft.VisualStudio.DevShell.dll');
 Enter-VsDevShell -VsInstallPath $vsPath -SkipAutomaticLocation
 **********************************************************************
 ** Visual Studio 2019 Developer PowerShell v16.11.9
 ** Copyright (c) 2021 Microsoft Corporation
 **********************************************************************
 cd $HOME
 echo "#include<stdio.h>" > blah.cpp; echo 'int main(){printf("Hi");return 1;}' >> blah.cpp
 cl blah.cpp
.\blah.exe
 # Hi
 rm blah.cpp
```

`$ENV:PATH`로 환경이 올바르게 업데이트되었는지 확인할 수도 있습니다.

## Microsoft Store Python 경로

여기서 설명하는 MS Windows용 Python은 해시를 사용한 비결정적 경로에 설치됩니다. 이 경로를 `PATH` 변수에 추가해야 합니다.

```powershell
$Env:Path += ";$env:LOCALAPPDATA\packages\pythonsoftwarefoundation.python.3.10_qbz5n2kfra8p0\localcache\local-packages\python310\scripts"
```

- [F2PY와 Windows Intel Fortran](intel.md)
- [F2PY와 MSYS2를 사용하는 Windows](msys2.md)
- [Windows에서의 F2PY와 Conda](conda.md)
- [Windows에서의 F2PY와 PGI Fortran](pgi.md)
