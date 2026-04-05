import { Device, SyllabusLevel, FileNode, StudyMaterial } from './types';

export const INITIAL_FILES: FileNode[] = [
  {
    name: 'home',
    type: 'directory',
    children: [
      {
        name: 'chottu',
        type: 'directory',
        children: [
          { name: 'mission_brief.txt', type: 'file', content: 'Welcome to CyberDeck X. I am Chottu, your administrator.\nYour mission is to master the art of ethical hacking.\nStart with the Foundations labs.' },
          { name: 'secrets.log', type: 'file', content: '2026-04-04: System breach detected from 192.168.1.200. Investigating...' },
          { name: 'tools', type: 'directory', children: [
            { name: 'nmap', type: 'file', content: 'Network Mapper' },
            { name: 'metasploit', type: 'file', content: 'Exploitation Framework' }
          ]}
        ]
      }
    ]
  },
  {
    name: 'etc',
    type: 'directory',
    children: [
      { name: 'passwd', type: 'file', content: 'root:x:0:0:root:/root:/bin/bash\nchottu:x:1000:1000:Chottu:/home/chottu:/bin/bash' },
      { name: 'hostname', type: 'file', content: 'cyberdeck-x' }
    ]
  },
  {
    name: 'var',
    type: 'directory',
    children: [
      { name: 'log', type: 'directory', children: [
        { name: 'syslog', type: 'file', content: 'Apr  4 09:40:15 cyberdeck-x kernel: [0.000000] Linux version 6.1.0-kali7-amd64' }
      ]}
    ]
  }
];

export const MOCK_DEVICES: Device[] = [
  {
    id: '1',
    ip: '192.168.1.1',
    hostname: 'CyberDeck-Gateway',
    type: 'router',
    status: 'online',
    risks: [
      {
        id: 'r1',
        severity: 'high',
        title: 'Exposed Telnet Port',
        description: 'Port 23 is open and transmitting data in plaintext.',
        mitigation: 'Disable Telnet and use SSH (Port 22) for remote management.'
      }
    ]
  },
  {
    id: '2',
    ip: '192.168.1.105',
    hostname: 'Workstation-Alpha',
    type: 'pc',
    status: 'online',
    risks: []
  },
  {
    id: '3',
    ip: '192.168.1.112',
    hostname: 'Smart-Fridge-IoT',
    type: 'iot',
    status: 'online',
    risks: [
      {
        id: 'r2',
        severity: 'medium',
        title: 'Outdated Firmware',
        description: 'Device is running firmware v1.0.4 which has known vulnerabilities.',
        mitigation: 'Check for manufacturer updates or isolate on a separate VLAN.'
      }
    ]
  },
  {
    id: '4',
    ip: '192.168.1.200',
    hostname: 'Lab-Server-01',
    type: 'server',
    status: 'offline',
    risks: []
  }
];

export const SYLLABUS_LEVELS: SyllabusLevel[] = [
  {
    id: 'lvl0',
    title: 'LEVEL 0 — DIGITAL & NETWORK FOUNDATIONS',
    index: 0,
    goal: 'Understand how systems work before security.',
    color: '#22c55e',
    modules: [
      {
        id: 'm0.1',
        title: 'Module 0.1 — Computer Basics',
        description: 'CPU, RAM, storage, processes, filesystems, permissions, virtualization, VMs, snapshots.',
        tasks: [
          { id: 't0.1.1', title: 'Hardware Audit', description: 'Identify CPU and RAM specs in the terminal.', completed: false, hint: 'Try "sysinfo" or "cat /proc/cpuinfo"' },
          { id: 't0.1.2', title: 'Process Listing', description: 'List all running processes.', completed: false, hint: 'Try "ps aux"' },
          { id: 't0.1.3', title: 'Permission Check', description: 'Check permissions of /etc/passwd.', completed: false, hint: 'Try "ls -l /etc/passwd"' }
        ]
      },
      {
        id: 'm0.2',
        title: 'Module 0.2 — Networking',
        description: 'OSI model, TCP/IP, ports, DNS, DHCP, ARP, routing, subnetting, NAT, VPN basics.',
        tasks: [
          { id: 't0.2.1', title: 'Ping Gateway', description: 'Test connectivity to the gateway.', completed: false, hint: 'Try "ping 192.168.1.1"' },
          { id: 't0.2.2', title: 'DNS Lookup', description: 'Resolve a hostname to an IP.', completed: false, hint: 'Try "nslookup google.com"' }
        ]
      }
    ],
    studyMaterials: ['s0.1', 's0.2', 's0.3'],
    skillUnlock: 'Can explain how devices communicate'
  },
  {
    id: 'lvl1',
    title: 'LEVEL 1 — LINUX, TERMUX & KALI WORKSPACE',
    index: 1,
    goal: 'Become comfortable in terminal environments.',
    color: '#eab308',
    modules: [
      {
        id: 'm1.1',
        title: 'Module 1.1 — Linux CLI',
        description: 'ls, cd, pwd, chmod, grep, awk, pipes, processes, cron, logs, package managers.',
        tasks: [
          { id: 't1.1.1', title: 'Directory Navigation', description: 'Navigate to /var/log.', completed: false, hint: 'Try "cd /var/log"' },
          { id: 't1.1.2', title: 'Log Analysis', description: 'Search for "kernel" in syslog.', completed: false, hint: 'Try "grep kernel syslog"' }
        ]
      }
    ],
    studyMaterials: ['s1.1', 's1.2'],
    skillUnlock: 'Comfortable in Linux + mobile terminal workflows'
  },
  {
    id: 'lvl2',
    title: 'LEVEL 2 — NETWORK VISIBILITY & FING-STYLE DISCOVERY',
    index: 2,
    goal: 'Learn asset discovery and safe network mapping.',
    color: '#f97316',
    modules: [
      {
        id: 'm2.1',
        title: 'Module 2.1 — Asset Discovery',
        description: 'IP discovery, hostname resolution, service identification, banner reading.',
        tasks: [
          { id: 't2.1.1', title: 'Network Scan', description: 'Scan the local network for devices.', completed: false, hint: 'Use the Scanner tab or "nmap 192.168.1.0/24"' }
        ]
      }
    ],
    studyMaterials: ['s2.1', 's2.2'],
    skillUnlock: 'Can safely inventory and assess a test network'
  },
  {
    id: 'lvl3',
    title: 'LEVEL 3 — WEB & API SECURITY TESTING',
    index: 3,
    goal: 'Learn how modern apps break.',
    color: '#3b82f6',
    modules: [
      {
        id: 'm3.1',
        title: 'Module 3.1 — Web Vulnerabilities',
        description: 'HTTP methods, cookies, sessions, auth flows, input validation, OWASP Top 10.',
        tasks: [
          { id: 't3.1.1', title: 'SQLi Bypass', description: 'Bypass a login using SQL injection.', completed: false, hint: "Try ' OR 1=1 --" }
        ]
      }
    ],
    studyMaterials: ['s3.1', 's3.2'],
    skillUnlock: 'Can assess web and API logic flaws safely'
  },
  {
    id: 'lvl4',
    title: 'LEVEL 4 — ANDROID APP SECURITY',
    index: 4,
    goal: 'Learn mobile app assessment.',
    color: '#ef4444',
    modules: [
      {
        id: 'm4.1',
        title: 'Module 4.1 — APK Analysis',
        description: 'APK structure, permissions, exported components, insecure storage.',
        tasks: [
          { id: 't4.1.1', title: 'Permission Review', description: 'Analyze app permissions in a manifest.', completed: false }
        ]
      }
    ],
    studyMaterials: ['s4.1', 's4.2'],
    skillUnlock: 'Mobile app security analyst basics'
  },
  {
    id: 'lvl5',
    title: 'LEVEL 5 — ACTIVE DIRECTORY & ENTERPRISE PENTESTING',
    index: 5,
    goal: 'Move into real enterprise environments.',
    color: '#a855f7',
    modules: [
      {
        id: 'm5.1',
        title: 'Module 5.1 — AD Foundations',
        description: 'AD structure, users/groups, Kerberos theory, SMB, GPOs.',
        tasks: [
          { id: 't5.1.1', title: 'User Enumeration', description: 'List AD users using net commands.', completed: false }
        ]
      }
    ],
    studyMaterials: ['s5.1', 's5.2'],
    skillUnlock: 'Enterprise pentest workflow understanding'
  },
  {
    id: 'lvl6',
    title: 'LEVEL 6 — RED TEAM OPERATIONS & ADVERSARY EMULATION',
    index: 6,
    goal: 'Teach full attack simulation ethically in a cyber range.',
    color: '#000000',
    modules: [
      {
        id: 'm6.1',
        title: 'Module 6.1 — Red Team Lifecycle',
        description: 'reconnaissance, phishing, persistence, privilege escalation, lateral movement.',
        tasks: [
          { id: 't6.1.1', title: 'Phishing Simulation', description: 'Design a phishing awareness campaign.', completed: false }
        ]
      }
    ],
    studyMaterials: ['s6.1', 's6.2'],
    skillUnlock: 'Red-team campaign planning & reporting'
  },
  {
    id: 'lvl7',
    title: 'LEVEL 7 — REPORTING, FORENSICS & BLUE TEAM SWITCH',
    index: 7,
    goal: 'Turn findings into business value.',
    color: '#78350f',
    modules: [
      {
        id: 'm7.1',
        title: 'Module 7.1 — Reporting & Remediation',
        description: 'pentest report writing, severity scoring, executive summaries, Sigma intro.',
        tasks: [
          { id: 't7.1.1', title: 'Severity Scoring', description: 'Calculate CVSS scores for findings.', completed: false }
        ]
      }
    ],
    studyMaterials: ['s7.1', 's7.2'],
    skillUnlock: 'Job-ready reporting + purple-team mindset'
  }
];

export const STUDY_MATERIALS: StudyMaterial[] = [
  { id: 's0.1', title: 'Cisco Networking Basics', category: 'Foundations', content: '# Cisco Networking Basics\n\nLearn the fundamentals of networking, including the OSI model and TCP/IP stack.' },
  { id: 's0.2', title: 'Google IT Support', category: 'Foundations', content: '# Google IT Support\n\nComprehensive guide to IT support, covering hardware, software, and networking.' },
  { id: 's0.3', title: 'Wireshark Starter Labs', category: 'Foundations', content: '# Wireshark Starter Labs\n\nHands-on labs to learn packet analysis with Wireshark.' },
  { id: 's1.1', title: 'Linux Journey', category: 'Linux', content: '# Linux Journey\n\nA step-by-step guide to learning the Linux command line.' },
  { id: 's1.2', title: 'Kali Docs', category: 'Linux', content: '# Kali Docs\n\nOfficial documentation for Kali Linux, the industry-standard pentesting OS.' },
  { id: 's2.1', title: 'Nmap Docs', category: 'Networking', content: '# Nmap Docs\n\nLearn how to use Nmap for network discovery and security auditing.' },
  { id: 's2.2', title: 'TCP/IP Illustrated', category: 'Networking', content: '# TCP/IP Illustrated\n\nThe definitive guide to the TCP/IP protocol suite.' },
  { id: 's3.1', title: 'PortSwigger Web Academy', category: 'Web', content: '# PortSwigger Web Academy\n\nFree online training for web security vulnerabilities.' },
  { id: 's3.2', title: 'OWASP WebGoat', category: 'Web', content: '# OWASP WebGoat\n\nA deliberately insecure web application for learning web security.' },
  { id: 's4.1', title: 'OWASP MASVS', category: 'Mobile', content: '# OWASP MASVS\n\nThe Mobile Application Security Verification Standard.' },
  { id: 's4.2', title: 'MobSF Labs', category: 'Mobile', content: '# MobSF Labs\n\nMobile Security Framework (MobSF) for automated mobile app analysis.' },
  { id: 's5.1', title: 'HTB Academy AD Path', category: 'Enterprise', content: '# HTB Academy AD Path\n\nLearn Active Directory pentesting with Hack The Box Academy.' },
  { id: 's5.2', title: 'Windows Internals', category: 'Enterprise', content: '# Windows Internals\n\nDeep dive into the architecture of the Windows operating system.' },
  { id: 's6.1', title: 'MITRE ATT&CK', category: 'Red Team', content: '# MITRE ATT&CK\n\nA globally-accessible knowledge base of adversary tactics and techniques.' },
  { id: 's6.2', title: 'Atomic Red Team', category: 'Red Team', content: '# Atomic Red Team\n\nLibrary of simple tests that every security team can execute to test their controls.' },
  { id: 's7.1', title: 'Splunk Free Labs', category: 'Blue Team', content: '# Splunk Free Labs\n\nLearn how to use Splunk for security monitoring and incident response.' },
  { id: 's7.2', title: 'SigmaHQ', category: 'Blue Team', content: '# SigmaHQ\n\nGeneric signature format for SIEM systems.' }
];
