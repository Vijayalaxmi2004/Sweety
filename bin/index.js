#!/usr/bin/env node

import { program } from 'commander';
import chalk from 'chalk';
import inquirer from 'inquirer';
import open from 'open';
import { fetchNews } from '../lib/news.js';

// Define valid topics
const VALID_TOPICS = [
  'WORLD',
  'NATION',
  'BUSINESS',
  'TECHNOLOGY',
  'ENTERTAINMENT',
  'SPORTS',
  'SCIENCE',
  'HEALTH'
];

// Setup commander CLI interface
program
  .name('google-news')
  .description('A command-line tool to fetch the latest Google News')
  .version('1.0.0')
  .option('-s, --search <query>', 'Search for specific news queries')
  .option('-t, --topic <topic>', `Filter by topic (${VALID_TOPICS.join(', ')})`)
  .option('-l, --limit <number>', 'Number of news items to fetch (default: 10)', (val) => parseInt(val, 10), 10)
  .option('-r, --region <country>', 'Region code (e.g. US, IN, GB - default: US)', 'US')
  .option('-g, --language <lang>', 'Language code (e.g. en, hi, fr - default: en)', 'en')
  .option('-i, --interactive', 'Run in interactive mode to select and open articles in browser', false)
  .parse(process.argv);

const options = program.opts();

// Help formatter for relative time
function formatRelativeTime(dateString) {
  try {
    const now = new Date();
    const date = new Date(dateString);
    const diffMs = now - date;
    if (isNaN(diffMs)) return dateString;

    const diffMins = Math.round(diffMs / 60000);
    const diffHours = Math.round(diffMs / 3600000);
    const diffDays = Math.round(diffMs / 86400000);

    if (diffMins < 1) {
      return 'just now';
    } else if (diffMins < 60) {
      return `${diffMins}m ago`;
    } else if (diffHours < 24) {
      return `${diffHours}h ago`;
    } else {
      return `${diffDays}d ago`;
    }
  } catch {
    return dateString;
  }
}

// Interactive selection loop
async function handleInteractiveMode(articles) {
  if (articles.length === 0) {
    console.log(chalk.yellow('\nNo articles found to display.'));
    return;
  }

  while (true) {
    console.clear();
    console.log(chalk.bold.bgBlue.white(' GOOGLE NEWS INTERACTIVE '));
    console.log(chalk.dim(`Found ${articles.length} articles. Use arrow keys to select, press Enter to open.\n`));

    const choices = articles.map((article, idx) => {
      const timeStr = formatRelativeTime(article.pubDate);
      const sourceStr = article.source ? `[${article.source}]` : '';
      return {
        name: `${idx + 1}. ${article.title} ${chalk.green(sourceStr)} ${chalk.dim(`(${timeStr})`)}`,
        value: idx
      };
    });

    choices.push(new inquirer.Separator());
    choices.push({ name: chalk.red('Exit Interactive Mode'), value: -1 });

    const { selectedIndex } = await inquirer.prompt([
      {
        type: 'list',
        name: 'selectedIndex',
        message: 'Select an article to open in your browser:',
        choices
      }
    ]);

    if (selectedIndex === -1) {
      console.log(chalk.blue('\nExited interactive mode. Have a great day!'));
      break;
    }

    const selectedArticle = articles[selectedIndex];
    console.log(chalk.yellow(`\nOpening: "${selectedArticle.title}"`));
    console.log(chalk.dim(`URL: ${selectedArticle.link}\n`));
    
    try {
      await open(selectedArticle.link);
    } catch (err) {
      console.error(chalk.red(`Failed to open link: ${err.message}`));
    }

    // Wait for keypress or confirmation before clearing and reloading
    await inquirer.prompt([
      {
        type: 'input',
        name: 'continue',
        message: 'Press Enter to return to the articles list...'
      }
    ]);
  }
}

// Main execution function
async function main() {
  // Validate Topic if provided
  if (options.topic) {
    const upperTopic = options.topic.toUpperCase();
    if (!VALID_TOPICS.includes(upperTopic)) {
      console.error(chalk.red(`Error: Invalid topic "${options.topic}".`));
      console.error(chalk.yellow(`Valid topics are: ${VALID_TOPICS.join(', ')}`));
      process.exit(1);
    }
    options.topic = upperTopic;
  }

  // Display status
  let searchDesc = 'Top Stories';
  if (options.search) {
    searchDesc = `Search: "${options.search}"`;
  } else if (options.topic) {
    searchDesc = `Topic: ${options.topic}`;
  }
  
  console.log(chalk.dim(`Fetching ${options.limit} items for ${searchDesc} (Region: ${options.region}, Lang: ${options.language})...\n`));

  try {
    const articles = await fetchNews({
      search: options.search,
      topic: options.topic,
      limit: options.limit,
      region: options.region,
      language: options.language
    });

    if (options.interactive) {
      await handleInteractiveMode(articles);
    } else {
      if (articles.length === 0) {
        console.log(chalk.yellow('No articles found matching criteria.'));
        return;
      }

      console.log(chalk.bold.cyan('================================================================================'));
      console.log(chalk.bold.cyan(`                    GOOGLE LATEST NEWS - ${searchDesc.toUpperCase()}                     `));
      console.log(chalk.bold.cyan('================================================================================\n'));

      articles.forEach((article, idx) => {
        const timeStr = formatRelativeTime(article.pubDate);
        const sourceStr = article.source ? `[${article.source}]` : '';
        
        console.log(`${chalk.bold.green((idx + 1).toString().padStart(2, ' '))}. ${chalk.white.bold(article.title)}`);
        console.log(`    ${chalk.dim('Source:')} ${chalk.green(sourceStr)}  ${chalk.dim('Time:')} ${chalk.yellow(timeStr)}`);
        console.log(`    ${chalk.dim('Link:')}   ${chalk.blue.underline(article.link)}`);
        console.log();
      });

      console.log(chalk.bold.cyan('================================================================================'));
    }
  } catch (error) {
    console.error(chalk.red(`\nError: ${error.message}`));
    process.exit(1);
  }
}

main();
