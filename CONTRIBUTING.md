# Contributing to MicroPony 🎙️

Thank you for your interest in contributing to MicroPony! This document provides guidelines for contributing to this open-source podcast automation platform.

## 🚀 Quick Start for Contributors

1. **Fork the repository**
2. **Clone your fork**
   ```bash
   git clone https://github.com/your-username/micropony.git
   cd micropony
   ```
3. **Set up development environment** (see below)
4. **Create a feature branch**
   ```bash
   git checkout -b feature/your-feature-name
   ```
5. **Make your changes**
6. **Test thoroughly**
7. **Submit a pull request**

## 🛠️ Development Setup

### Prerequisites
- Node.js 18+
- npm or yarn
- Supabase account (free tier works)
- FFmpeg (for audio processing)

### Local Development

#### 1. Set up Vercel App (for API development)
```bash
cd vercel-app
npm install
cp .env.example .env
# Configure your .env file
npm run dev
```

#### 2. Set up Local Daemon (for file processing)
```bash
cd local-daemon
npm install
cp .env.example .env
# Configure your .env file
npm run dev
```

### Environment Configuration

Create `.env` files in both directories using the `.env.example` templates. You'll need:
- Supabase project URL and service role key
- Webhook secret for local-to-Vercel communication
- Social media API keys (optional, for testing social features)

## 📋 Contribution Guidelines

### Code Style
- **TypeScript**: Strict mode enabled
- **ESLint**: Follow existing configuration
- **Prettier**: Code formatting (if configured)
- **Naming**: Use descriptive variable and function names
- **Comments**: Add JSDoc comments for public APIs

### Commit Messages
Use conventional commit format:
```
type(scope): description

feat(social): add Instagram posting support
fix(daemon): resolve file watcher memory leak
docs(readme): update installation instructions
```

Types: `feat`, `fix`, `docs`, `style`, `refactor`, `test`, `chore`

### Pull Request Process

1. **Update documentation** if needed
2. **Add tests** for new functionality
3. **Ensure all tests pass**
4. **Update CHANGELOG.md** if applicable
5. **Request review** from maintainers

### Testing Requirements

- **Unit tests**: For utility functions and services
- **Integration tests**: For API endpoints
- **Manual testing**: For file processing workflows
- **Security testing**: For authentication and input validation

## 🎯 Areas for Contribution

### High Priority
- **React Dashboard**: Web interface for managing episodes and social posts
- **Additional Social Platforms**: TikTok, YouTube, etc.
- **Error Handling**: Improved error recovery and retry logic
- **Performance**: Optimization for large file processing

### Medium Priority
- **Deployment Guides**: Docker, AWS, other cloud providers
- **API Documentation**: OpenAPI/Swagger specs
- **Monitoring**: Health checks, metrics, alerting
- **Internationalization**: Multi-language support

### Low Priority / Fun Projects
- **Mobile App**: React Native companion app
- **Browser Extension**: Upload files from web
- **AI Features**: Auto-generate episode titles/descriptions
- **Analytics**: Podcast performance tracking

## 🔒 Security Considerations

### Before Contributing
- Review `SECURITY.md` for security guidelines
- Never commit secrets or API keys
- Use environment variables for all configuration
- Validate all user inputs
- Follow principle of least privilege

### Security Testing
- Test with malicious file inputs
- Verify webhook authentication
- Check for information disclosure
- Validate rate limiting works

## 🐛 Bug Reports

### Before Reporting
1. **Search existing issues** to avoid duplicates
2. **Test with latest version**
3. **Reproduce in clean environment**

### Bug Report Template
```markdown
## Bug Description
Clear description of the issue

## Steps to Reproduce
1. Step one
2. Step two
3. Step three

## Expected Behavior
What should happen

## Actual Behavior
What actually happens

## Environment
- OS: [e.g., macOS 13.0]
- Node.js: [e.g., 18.17.0]
- MicroPony Version: [e.g., 1.0.0]

## Additional Context
Logs, screenshots, etc.
```

## 💡 Feature Requests

### Feature Request Template
```markdown
## Feature Description
Clear description of the proposed feature

## Use Case
Why is this feature needed?

## Proposed Solution
How would you implement this?

## Alternatives Considered
Other approaches you've thought about

## Additional Context
Examples, mockups, etc.
```

## 📁 Project Structure

Understanding the codebase:

```
micropony/
├── vercel-app/           # Vercel-hosted web application
│   ├── pages/api/       # Next.js API routes
│   ├── lib/             # Shared utilities and services
│   ├── models/          # Database models
│   └── types/           # TypeScript type definitions
│
├── local-daemon/        # Local file processing daemon
│   ├── src/             # TypeScript source code
│   │   ├── services/    # Core services (file watcher, storage, etc.)
│   │   └── config.ts    # Configuration management
│   └── scripts/         # Deployment and management scripts
│
└── docs/                # Documentation
```

## 🎨 Design Principles

### Architecture
- **Separation of Concerns**: Vercel for web, local daemon for files
- **Security First**: Environment variables, input validation, auth
- **Scalability**: Stateless APIs, cloud storage, async processing
- **Developer Experience**: Clear APIs, good documentation, easy setup

### Code Quality
- **Type Safety**: Leverage TypeScript fully
- **Error Handling**: Graceful degradation, helpful error messages
- **Performance**: Optimize for common use cases
- **Maintainability**: Clean code, clear abstractions

## 🤝 Code of Conduct

### Our Standards
- **Be respectful** and inclusive
- **Be constructive** in feedback
- **Be patient** with new contributors
- **Be helpful** and welcoming

### Unacceptable Behavior
- Harassment, discrimination, or hostile behavior
- Spam, trolling, or disruptive comments
- Publishing private information without consent

## 🏆 Recognition

Contributors will be recognized in:
- **README.md** contributors section
- **Release notes** for significant contributions
- **GitHub contributors** graph

## 📞 Getting Help

- **GitHub Discussions**: For questions and general discussion
- **GitHub Issues**: For bugs and feature requests
- **Documentation**: Check existing docs first

## 📈 Roadmap

See our [project roadmap](https://github.com/your-username/micropony/projects) for planned features and current progress.

---

Thank you for contributing to MicroPony! Together we're building the future of podcast automation! 🚀🎙️